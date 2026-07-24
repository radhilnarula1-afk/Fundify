'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { StartupProfile, InvestorProfile } from '@fundify/shared';
import { Search, Filter, Bookmark, Eye, Star } from 'lucide-react';
import { calculateClientMatchScore } from '@/lib/match';
import { useToast } from '@/components/Toast';

export default function InvestorDealFlowPage() {
  const { showToast } = useToast();
  const [startups, setStartups] = useState<StartupProfile[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [investor, setInvestor] = useState<InvestorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchlistOnly, setWatchlistOnly] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');
  const [maxValuation, setMaxValuation] = useState<number | undefined>(undefined);
  const [minRevenue, setMinRevenue] = useState<number | undefined>(undefined);
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [list, saved, me] = await Promise.all([
          api.startups.getAll({ search, stage, maxValuation, minRevenue }),
          api.investors.getWatchlist(),
          api.investors.getMe().catch(() => null)
        ]);
        setStartups(list);
        setWatchlist(saved);
        setInvestor(me);
      } catch (err: any) {
        console.error(err);
        if (err?.status === 401 || err?.message?.includes('401')) {
          setError('Your session has expired. Please sign in again.');
        } else {
          setError('Failed to load deal flow. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [search, stage, maxValuation, minRevenue]);

  const handleToggleWatchlist = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (pending.has(id)) return;

    setPending(prev => new Set(prev).add(id));
    const wasWatchlisted = watchlist.includes(id);
    setWatchlist(prev => wasWatchlisted ? prev.filter(x => x !== id) : [...prev, id]);

    try {
      await api.investors.toggleWatchlist(id);
      showToast(wasWatchlisted ? 'Removed from watchlist' : 'Added to watchlist');
    } catch (err) {
      setWatchlist(prev => wasWatchlisted ? [...prev, id] : prev.filter(x => x !== id));
      console.error(err);
    } finally {
      setPending(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const displayedStartups = watchlistOnly
    ? startups.filter(s => watchlist.includes(s.id))
    : startups;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Institutional Deal Flow Marketplace
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">Verified deal flow filtered by maximum valuation caps, monthly ARR, and thesis criteria.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-ink-950 p-1">
            <button
              onClick={() => setWatchlistOnly(false)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all ${
                !watchlistOnly
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-ink-950 shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Deals ({startups.length})
            </button>
            <button
              onClick={() => setWatchlistOnly(true)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all flex items-center gap-1 ${
                watchlistOnly
                  ? 'bg-amber-500 text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-500'
              }`}
            >
              <Star className="w-3 h-3 fill-current" /> Starred ({watchlist.length})
            </button>
          </div>

          <Link
            href="/investor/thesis"
            className="px-4 py-2 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-900 dark:text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Filter className="w-3.5 h-3.5" /> Edit Thesis
          </Link>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="editorial-card p-4 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Filter sector, tech, keywords..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-slate-600 font-mono"
          />
        </div>

        <div>
          <select
            value={stage}
            onChange={e => setStage(e.target.value)}
            className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
          >
            <option value="">All Funding Stages</option>
            <option value="PRE_SEED">Pre-Seed</option>
            <option value="SEED">Seed</option>
            <option value="SERIES_A">Series A</option>
            <option value="SERIES_B">Series B</option>
          </select>
        </div>

        <div>
          <select
            value={maxValuation || ''}
            onChange={e => setMaxValuation(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
          >
            <option value="">Max Valuation Cap (Any)</option>
            <option value="10000000">Under $10M Cap</option>
            <option value="20000000">Under $20M Cap</option>
            <option value="50000000">Under $50M Cap</option>
          </select>
        </div>

        <div>
          <select
            value={minRevenue || ''}
            onChange={e => setMinRevenue(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
          >
            <option value="">Min ARR (Any)</option>
            <option value="10000">$10k+ / mo ARR</option>
            <option value="40000">$40k+ / mo ARR</option>
            <option value="80000">$80k+ / mo ARR</option>
          </select>
        </div>
      </div>

      {/* Startup Cards Grid */}
      {error ? (
        <div className="py-16 px-6 text-center bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-4">
          <p className="text-rose-700 dark:text-rose-400 font-mono text-xs uppercase font-bold">{error}</p>
          <a href="/login" className="inline-block px-4 py-2 bg-rose-500 text-white rounded text-xs font-mono font-bold uppercase hover:bg-rose-600">Sign In Again</a>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map(i => (
            <div key={i} className="editorial-card rounded-xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-start justify-between">
                <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-7 w-7 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="h-6 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-7 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : displayedStartups.length === 0 ? (
        <div className="py-16 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">No startups match your filters. Try adjusting valuation or stage.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedStartups.map(s => {
            const isSaved = watchlist.includes(s.id);
            const matchScore = investor ? calculateClientMatchScore(s, investor) : null;
            return (
              <div key={s.id} className="editorial-card rounded-xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 hover:border-slate-400 transition-all flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {typeof s.readinessScore === 'number' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 dark:bg-ink-950 text-white border border-slate-700">
                          {s.readinessScore}% Readiness
                        </span>
                      )}
                      {matchScore !== null && (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          matchScore >= 80 
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                            : matchScore >= 60 
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                        }`}>
                          {matchScore}% Match
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => handleToggleWatchlist(e, s.id)}
                      className={`p-1.5 rounded border transition-all ${
                        isSaved
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                          : 'bg-slate-50 dark:bg-ink-950 border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-amber-500'
                      }`}
                      title={isSaved ? 'Remove Star' : 'Star Startup'}
                    >
                      <Star className={`w-4 h-4 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">{s.companyName}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{s.industry} • {s.fundingStage.replace('_', ' ')}</p>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans line-clamp-3">
                    {s.tagline}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-[11px]">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-bold block uppercase text-[9px]">Target Raise</span>
                      <span className="font-extrabold text-slate-900 dark:text-white">${(s.amountRaising / 1e6).toFixed(2)}M</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-bold block uppercase text-[9px]">Valuation Cap</span>
                      <span className="font-extrabold text-slate-900 dark:text-white">${(s.valuationCap / 1e6).toFixed(1)}M</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between font-mono">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">${s.revenue.toLocaleString()}/mo</span>
                  <Link
                    href={`/investor/startup/${s.id}`}
                    className="px-3.5 py-1.5 rounded bg-slate-900 dark:bg-ink-900 border border-slate-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 hover:bg-slate-800"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect Deal
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
