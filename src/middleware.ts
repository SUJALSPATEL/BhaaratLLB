import { withAuth } from 'next-auth/middleware'

// Protect these routes — redirect to /login if not authenticated
export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: ['/dashboard/:path*', '/upload/:path*', '/analyze/:path*'],
}
