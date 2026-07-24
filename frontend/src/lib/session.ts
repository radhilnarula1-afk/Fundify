import type { Session } from '@supabase/supabase-js';

export type UserRole = 'founder' | 'investor';

// The rest of the app (Navbar, api.ts, messages, network) reads auth state from
// these localStorage keys. Until those are migrated to read the Supabase session
// directly, we mirror the real session into them so nothing downstream breaks.
export function persistSession(session: Session, role: UserRole): void {
  const email = session.user.email ?? '';
  const payload = {
    email,
    role,
    token: session.access_token,
    userId: session.user.id,
    loggedInAt: new Date().toISOString(),
  };

  localStorage.setItem('fundify_user', JSON.stringify(payload));
  localStorage.setItem('fundify_user_role', role);
  localStorage.setItem('fundify_user_email', email);

  // Navbar and others listen for this to re-read role without a reload.
  window.dispatchEvent(new Event('storage'));
}

export function clearSession(): void {
  localStorage.removeItem('fundify_user');
  localStorage.removeItem('fundify_user_role');
  localStorage.removeItem('fundify_user_email');
  localStorage.removeItem('fundify_user_profile');
  localStorage.removeItem('myStartupId');
  window.dispatchEvent(new Event('storage'));
}
