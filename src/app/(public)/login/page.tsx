import type { Metadata } from 'next';
import { testLoginEnabled } from '@/auth';
import { signInForTests, signInWithGitHub } from '@/features/auth/actions';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';

export const metadata: Metadata = { title: 'Вход' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  // The middleware passes an absolute URL; keep only the path (validated again in the action).
  const redirectTo = callbackUrl ? new URL(callbackUrl, 'http://local').pathname : '/dashboard';

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader>
        <CardTitle>Вход</CardTitle>
        <CardDescription>Дашборд и чат доступны после входа.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form action={signInWithGitHub}>
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <Button type="submit" className="w-full">
            Войти через GitHub
          </Button>
        </form>
        {testLoginEnabled && (
          <form action={signInForTests} className="flex flex-col gap-2 border-t pt-4">
            <input type="hidden" name="redirectTo" value={redirectTo} />
            <label htmlFor="name" className="text-sm text-muted-foreground">
              Имя
            </label>
            <Input id="name" name="name" placeholder="Демо" />
            <Button type="submit" variant="outline">
              Войти без GitHub
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
