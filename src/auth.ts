import NextAuth, { type NextAuthConfig } from 'next-auth';
import type { Provider } from 'next-auth/providers';
import Credentials from 'next-auth/providers/credentials';
import GitHub from 'next-auth/providers/github';

export const testLoginEnabled = process.env.AUTH_TEST_LOGIN === '1';

const providers: Provider[] = [GitHub];

// Login without OAuth for E2E tests and the demo deploy. Off unless explicitly enabled.
if (testLoginEnabled) {
  providers.push(
    Credentials({
      id: 'test',
      name: 'Test login',
      credentials: { name: { label: 'Имя', type: 'text' } },
      authorize(credentials) {
        const raw = typeof credentials?.name === 'string' ? credentials.name.trim() : '';
        const name = raw.slice(0, 40) || 'Демо';
        return { id: `test:${name}`, name };
      },
    }),
  );
}

export const authConfig = {
  providers,
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  trustHost: true,
  callbacks: {
    // Used by the middleware: pages redirect to /login, API routes answer 401.
    authorized({ auth, request }) {
      if (auth?.user) return true;
      if (request.nextUrl.pathname.startsWith('/api/')) {
        return Response.json({ error: 'unauthorized' }, { status: 401 });
      }
      return false;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
