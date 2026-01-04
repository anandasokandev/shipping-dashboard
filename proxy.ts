import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it')

export async function proxy(request: NextRequest) {
    const session = request.cookies.get('session')?.value
    const { pathname } = request.nextUrl

    // Define public paths that don't require authentication
    const isPublicPath =
        pathname === '/login' ||
        pathname === '/register' ||
        pathname === '/forgot-password' ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/static') ||
        pathname === '/favicon.ico'

    // If there is no session and the path is private
    if (!session && !isPublicPath) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // If there is a session
    if (session) {
        try {
            // Verify the token
            await jwtVerify(session, JWT_SECRET)

            // If user is on login or register page and token is valid, redirect to dashboard
            if (pathname === '/login' || pathname === '/register') {
                return NextResponse.redirect(new URL('/dashboard', request.url))
            }
        } catch (error) {
            // If token is invalid (expired or tampered)
            if (!isPublicPath) {
                if (pathname.startsWith('/api')) {
                    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
                }
                const response = NextResponse.redirect(new URL('/login', request.url))
                response.cookies.delete('session')
                return response
            }
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
}
