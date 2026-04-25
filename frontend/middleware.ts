import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostHeader = request.headers.get('host') || url.host;
  const hostname = hostHeader.split(':')[0];
  const HUB_URL = `http://${hostname}:5050/login`;
  
  // 1. Check if token is arriving via query string from Matrix Hub
  const tokenParam = url.searchParams.get('token');
  
  if (tokenParam) {
    // Create a response that redirects to the same URL but without the token param
    url.searchParams.delete('token');
    const response = NextResponse.redirect(url);
    
    // Set the token as a cookie
    // We use the same name 'access_token' to be consistent with the Hub
    response.cookies.set('access_token', tokenParam, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 hours
    });
    
    return response;
  }
  
  // 2. If no token in URL, check if cookie exists
  const tokenCookie = request.cookies.get('access_token');
  
  // Protect all routes except public assets and explicit public routes
  // For now, making everything protected
  if (!tokenCookie) {
    // No token found, redirect to Hub
    return NextResponse.redirect(HUB_URL);
  }
  
  // Token exists, proceed
  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes, if we have any frontend APIs)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - reservar (public booking portal)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|reservar).*)',
  ],
};

