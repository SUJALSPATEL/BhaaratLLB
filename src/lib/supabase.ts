import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  contracts: {
    id: string
    name: string
    file_name: string
    file_type: string
    file_url: string | null
    raw_text: string | null
    status: 'pending' | 'processing' | 'complete' | 'failed'
    contract_type: string | null
    overall_risk_score: number
    overall_risk_level: string
    executive_summary: string | null
    party_a: string | null
    party_b: string | null
    created_at: string
    updated_at: string
  }
  clauses: {
    id: string
    contract_id: string
    clause_index: number
    title: string
    text: string
    clause_type: string
    created_at: string
  }
  risk_analyses: {
    id: string
    clause_id: string
    contract_id: string
    severity: 'high' | 'medium' | 'low' | 'safe'
    risk_score: number
    confidence_score: number
    risk_category: string | null
    risk_flags: string[]
    plain_english_summary: string | null
    real_world_consequences: string[]
    affected_areas: string[]
    why_risky: string | null
    created_at: string
  }
  negotiations: {
    id: string
    clause_id: string
    contract_id: string
    negotiation_points: string[]
    safer_alternative: string | null
    missing_protections: string[]
    priority_level: string
    created_at: string
  }
  simulations: {
    id: string
    contract_id: string
    user_question: string
    scenario: string | null
    consequence: string | null
    likelihood: string | null
    recommendations: string[]
    created_at: string
  }
  reports: {
    id: string
    contract_id: string
    financial_risk_score: number
    privacy_risk_score: number
    employment_risk_score: number
    ip_risk_score: number
    compliance_risk_score: number
    high_risk_clauses: number
    medium_risk_clauses: number
    low_risk_clauses: number
    safe_clauses: number
    key_findings: string[]
    immediate_actions: string[]
    created_at: string
  }
}
