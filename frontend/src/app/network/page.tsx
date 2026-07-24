'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile } from '@fundify/shared';
import { api } from '@/lib/api';
import { Search, ShieldCheck, User, MessageSquare, Linkedin, Globe } from 'lucide-react';

export default function NetworkDirectoryPage() {
  const router = useRouter();
  const [network, setNetwork] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'FOUNDER' | 'INVESTOR'>('ALL');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentRole, setCurrentRole] = useState<string>('investor');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUserId(localStorage.getItem('fundify_user_email') || '');
      setCurrentRole(localStorage.getItem('fundify_user_role') || 'investor');
    }
    api.network
      .getAll()
      .then(setNetwork)
      .catch(err => console.error('Failed to load network directory:', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = network.filter(p => {
    // Filter out self to avoid circular presentation
    if (currentUserId && p.id === currentUserId) return false;

    if (roleFilter !== 'ALL' && p.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q) ||
        p.skillsOrFocus.some(s => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white flex items-center gap-2">
            Institutional Founder & VC Network
          </h1>
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Connect directly with verified founders and venture capital partners.
          </p>
        </div>

        <button
          onClick={() => router.push(currentRole === 'founder' ? '/founder/profile' : '/investor/profile')}
          className="px-4 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold font-mono text-xs uppercase tracking-wider shadow hover:bg-slate-800 dark:hover:bg-ivory-100"
        >
          View My Profile
        </button>
      </div>

      {/* Filter Control Bar */}
      <div className="editorial-card p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center font-mono">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search name, company, sector, skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-slate-600"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-ink-950 p-1 rounded border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => setRoleFilter('ALL')}
            className={`px-3 py-1.5 rounded font-bold uppercase transition-all ${
              roleFilter === 'ALL' ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Network ({network.filter(p => p.id !== currentUserId).length})
          </button>
          <button
            onClick={() => setRoleFilter('FOUNDER')}
            className={`px-3 py-1.5 rounded font-bold uppercase transition-all ${
              roleFilter === 'FOUNDER' ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Founders ({network.filter(p => p.role === 'FOUNDER' && p.id !== currentUserId).length})
          </button>
          <button
            onClick={() => setRoleFilter('INVESTOR')}
            className={`px-3 py-1.5 rounded font-bold uppercase transition-all ${
              roleFilter === 'INVESTOR' ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Investors / VCs ({network.filter(p => p.role === 'INVESTOR' && p.id !== currentUserId).length})
          </button>
        </div>
      </div>

      {/* Network Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">Loading network directory…</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">No members match your filters yet.</div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(p => (
          <div key={p.id} className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between hover:border-slate-400 transition-all shadow-sm">
            <div className="space-y-3">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                  {p.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>

                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.name}</h3>
                    {p.isVerified && <ShieldCheck className="w-4 h-4 text-brand-blue" />}
                  </div>
                  <p className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400">{p.title} • {p.company}</p>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold inline-block mt-1 ${
                    p.role === 'FOUNDER' ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950' : 'bg-slate-200 dark:bg-ink-900 text-slate-800 dark:text-slate-300'
                  }`}>
                    {p.role}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans line-clamp-3">
                {p.bio}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-[10px]">
                {p.skillsOrFocus.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-ink-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between font-mono text-xs">
              <div className="flex items-center gap-2">
                {p.linkedinUrl && (
                  <a href={p.linkedinUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brand-blue">
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {p.website && (
                  <a href={p.website} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brand-blue">
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>

              <button
                onClick={() => router.push(`/messages?recipientId=${encodeURIComponent(p.id)}&name=${encodeURIComponent(p.company || p.name)}`)}
                className="px-3.5 py-1.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase tracking-wider flex items-center gap-1.5 shadow hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Connect & Message
              </button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
