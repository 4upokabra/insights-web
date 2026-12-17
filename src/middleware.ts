export { auth as middleware } from '@/auth';

// Only private areas go through auth: public pages (/, /login, /reports) stay
// static and do not pay for a session check.
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/videos/:path*',
    '/chat/:path*',
    '/api/videos/:path*',
    '/api/chat/:path*',
    '/api/ask/:path*',
  ],
};
