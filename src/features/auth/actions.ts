'use server';

import { signIn, signOut } from '@/auth';

/** Only same-site paths: an attacker's link must not turn login into a redirect to their site. */
export async function safeRedirect(target: FormDataEntryValue | null): Promise<string> {
  const value = typeof target === 'string' ? target : '';
  return value.startsWith('/') && !value.startsWith('//') ? value : '/dashboard';
}

export async function signInWithGitHub(formData: FormData): Promise<void> {
  await signIn('github', { redirectTo: await safeRedirect(formData.get('redirectTo')) });
}

export async function signInForTests(formData: FormData): Promise<void> {
  await signIn('test', {
    name: formData.get('name'),
    redirectTo: await safeRedirect(formData.get('redirectTo')),
  });
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: '/' });
}
