import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { runAnalysisPipeline } from '@/lib/pipeline'
import { v4 as uuidv4 } from 'uuid'

// Force Node.js runtime — required for pdf-parse (uses fs) and mammoth
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  // Require authenticated session
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  const userId = (session.user as typeof session.user & { id?: string }).id ?? session.user.email ?? 'anonymous'

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Unsupported file type. Please upload PDF, DOCX, or TXT.' }, { status: 400 })
    }

    const fileType = file.type.includes('pdf') ? 'pdf' : file.type.includes('word') ? 'docx' : 'txt'
    const contractId = uuidv4()
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let rawText = ''

    if (fileType === 'txt') {
      rawText = buffer.toString('utf-8')
    } else if (fileType === 'pdf') {
      try {
        // Use top-level require — subpaths like ./lib/pdf-parse.js break when
        // Next.js copies the package to .next/server/node_modules/pdf-parse-HASH/.
        // With serverExternalPackages, this runs in real Node.js so fs works fine.
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const mod = require('pdf-parse')
        // Handle both: direct CJS export (v1.x) and ESM interop .default (v2.x)
        const pdfParse: (buf: Buffer, opts?: Record<string, unknown>) => Promise<{ text: string }> =
          typeof mod === 'function' ? mod : mod.default ?? mod

        const pdfData = await pdfParse(buffer)
        rawText = (pdfData.text ?? '').replace(/\x00/g, '').trim()
      } catch (pdfErr) {
        const msg = pdfErr instanceof Error ? pdfErr.message : String(pdfErr)
        return NextResponse.json(
          {
            error: `PDF parsing failed: ${msg}. Ensure the file is a text-based PDF (not scanned). Try converting to DOCX or TXT.`,
          },
          { status: 422 }
        )
      }

    } else if (fileType === 'docx') {
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ buffer })
      rawText = result.value
    }

    if (!rawText || rawText.trim().length < 100) {
      return NextResponse.json({ error: 'Could not extract text from file. Please ensure it is not scanned/image-only.' }, { status: 422 })
    }

    // Create contract record
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .insert({
        id: contractId,
        user_id: userId,
        name: file.name.replace(/\.[^.]+$/, ''),
        file_name: file.name,
        file_type: fileType,
        raw_text: rawText,
        status: 'pending',
      })
      .select()
      .single()

    if (contractError) {
      throw new Error(`Failed to create contract: ${contractError.message}`)
    }

    // Run analysis pipeline in background
    runAnalysisPipeline(contractId, rawText).catch(console.error)

    return NextResponse.json({
      success: true,
      contractId: contractId,
      fileName: file.name,
      textLength: rawText.length,
      message: 'Contract uploaded. Analysis started.',
    })
  } catch (error) {
    console.error('[Upload API Error]', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
