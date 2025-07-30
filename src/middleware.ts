
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  const isPublicPath = path === '/login' || path === '/register' || path === '/';

  const token = request.cookies.get('token')?.value || '';

  if (isPublicPath && token) {
    // Attempt to redirect to a default dashboard page if a token exists.
    // In a real app, you might want to decode the token to get the user's role
    // and redirect to the correct dashboard. For now, we can redirect to a generic one
    // or just to the student one as a default.
    return NextResponse.redirect(new URL('/dashboard/student', request.nextUrl));
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/dashboard/:path*',
    '/hostel-search',
    '/messes',
    '/roommate-finder',
    '/bundles',
    '/favorites',
  ],
}
