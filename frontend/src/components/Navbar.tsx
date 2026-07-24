'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MessageSquare, Sun, Moon, HelpCircle, Users, User, Rocket, Briefcase, LogOut } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { supabase } from '@/lib/supabase';
import { clearSession } from '@/lib/session';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [role, setRole] = useState<'founder' | 'investor' | null>(null);

  useEffect(() => {
    function syncRole() {
      const savedRole = localStorage.getItem('fundify_user_role') as 'founder' | 'investor' | null;
      if (savedRole === 'founder' || savedRole === 'investor') {
        setRole(savedRole);
      } else if (pathname.startsWith('/founder')) {
        setRole('founder');
      } else if (pathname.startsWith('/investor')) {
        setRole('investor');
      } else {
        setRole(null);
      }
    }

    syncRole();
    window.addEventListener('storage', syncRole);
    return () => window.removeEventListener('storage', syncRole);
  }, [pathname]);

  const handleSignOut = async () => {
    // End the real Supabase session, then clear the mirrored local state.
    await supabase.auth.signOut();
    clearSession();
    setRole(null);
    router.push('/login');
  };

  // The portal a user sees is driven by their signed-in role, NOT the current
  // URL — so visiting your profile never flips you into the other portal.
  const isFounderActive = role === 'founder';
  const isInvestorActive = role === 'investor';
  const profileHref = role === 'investor' ? '/investor/profile' : '/founder/profile';
  const onProfilePage = pathname === '/founder/profile' || pathname === '/investor/profile';

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-ink-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-xl font-extrabold tracking-tighter text-slate-900 dark:text-white uppercase font-sans">
            FUNDIFY <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tracking-widest border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 rounded ml-1">OS</span>
          </span>
        </Link>

        {/* Center Nav — Tailored per role with ZERO overlap */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider font-mono">
          <Link
            href="/how-it-works"
            className={`flex items-center gap-1.5 transition-colors ${pathname.startsWith('/how-it-works') ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white pb-5 mt-5 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            How It Works
          </Link>

          {/* Founder Mode Links */}
          {isFounderActive && (
            <Link
              href="/founder"
              className={`flex items-center gap-1.5 transition-colors ${pathname.startsWith('/founder') && !pathname.startsWith('/founder/profile') ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white pb-5 mt-5 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
            >
              <Rocket className="w-3.5 h-3.5 text-brand-blue" />
              Founder Studio
            </Link>
          )}

          {/* Investor Mode Links */}
          {isInvestorActive && (
            <Link
              href="/investor"
              className={`flex items-center gap-1.5 transition-colors ${pathname.startsWith('/investor') && !pathname.startsWith('/investor/profile') ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white pb-5 mt-5 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
            >
              <Briefcase className="w-3.5 h-3.5 text-brand-blue" />
              Deal Flow Marketplace
            </Link>
          )}

          <Link
            href="/network"
            className={`flex items-center gap-1.5 transition-colors ${pathname.startsWith('/network') ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white pb-5 mt-5 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
          >
            <Users className="w-3.5 h-3.5" />
            Network
          </Link>

          <Link
            href="/messages"
            className={`flex items-center gap-1.5 transition-colors ${pathname.startsWith('/messages') ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white pb-5 mt-5 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Deal Room Chat
          </Link>
        </nav>

        {/* Right CTA Badges */}
        <div className="flex items-center gap-3">
          {/* Institutional Portal Badge */}
          {isFounderActive ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-[10px] font-bold uppercase tracking-widest shadow">
              <Rocket className="w-3 h-3 text-brand-blue" /> Founder Portal
            </div>
          ) : isInvestorActive ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white font-mono text-[10px] font-bold uppercase tracking-widest">
              <Briefcase className="w-3 h-3 text-brand-blue" /> Investor Portal
            </div>
          ) : null}

          <Link
            href={profileHref}
            className={`flex items-center gap-1 px-3 py-1.5 rounded border font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              onProfilePage
                ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 border-slate-900 dark:border-white shadow'
                : 'border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            My Profile
          </Link>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-md border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <button
            onClick={handleSignOut}
            className="p-2 rounded-md border border-slate-300 dark:border-slate-800 text-slate-500 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
