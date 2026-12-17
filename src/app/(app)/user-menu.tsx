'use client';

import { useSession } from 'next-auth/react';
import { signOutAction } from '@/features/auth/actions';
import { Button } from '@/shared/ui/button';

/** Reads the session on the client, so the private layout itself stays static. */
export function UserMenu() {
  const { data } = useSession();
  return (
    <div className="ml-auto flex items-center gap-3">
      {data?.user?.name && (
        <span className="text-sm text-muted-foreground" data-testid="user-name">
          {data.user.name}
        </span>
      )}
      <form action={signOutAction}>
        <Button variant="ghost" size="sm" type="submit">
          Выйти
        </Button>
      </form>
    </div>
  );
}
