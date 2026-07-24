'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { persistSession, type UserRole } from '@/lib/session';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const finalize = async () => {
      // Role the user picked on the login page, passed through the redirect.
      const roleParam = searchParams.get('role');
      const role: UserRole = roleParam === 'investor' ? 'investor' : 'founder';

      // detectSessionInUrl parses the OAuth response automatically; give it a
      // moment, then read the session.
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (cancelled) return;

      if (sessionError || !data.session) {
        setError(sessionError?.message ?? 'Could not complete sign-in. Please try again.');
        return;
      }

      // Prefer a role already saved on the account; otherwise use the picker
      // value and persist it back onto the account for next time.
      const savedRole = (data.session.user.user_metadata?.role as UserRole) || role;
      if (!data.session.user.user_metadata?.role) {
        await supabase.auth.updateUser({ data: { role: savedRole } });
      }

      persistSession(data.session, savedRole);
      router.replace(savedRole === 'founder' ? '/founder' : '/investor');
    };

    finalize();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <div className="max-w-md mx-auto py-24 text-center space-y-4">
      {error ? (
        <>
          <p className="text-sm text-rose-600 dark:text-rose-400 font-mono">{error}</p>
          <button
            onClick={() => router.replace('/login')}
            className="text-xs font-mono underline text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            Back to sign in
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
          <p className="text-xs font-mono uppercase tracking-widest">Completing sign-in…</p>
        </div>
      )}
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-600 dark:text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
        <p className="text-xs font-mono uppercase tracking-widest">Loading auth session…</p>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}

