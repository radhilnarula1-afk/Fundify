'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { InvestorProfile } from '@fundify/shared';
import { ArrowLeft, Save, Briefcase, DollarSign, Target, Globe, ShieldAlert, Layers } from 'lucide-react';

const AVAILABLE_INDUSTRIES = [
  'Healthcare AI',
  'Cybersecurity',
  'Enterprise B2B SaaS',
  'Cloud Infrastructure / GenAI',
  'CleanTech / Energy',
  'Fintech',
  'BioTech',
  'Robotics / Hardware'
];

const AVAILABLE_STAGES = [
  { id: 'PRE_SEED', label: 'Pre-Seed' },
  { id: 'SEED', label: 'Seed' },
  { id: 'SERIES_A', label: 'Series A' },
  { id: 'SERIES_B', label: 'Series B' },
  { id: 'GROWTH', label: 'Growth' }
];

const AVAILABLE_BUSINESS_MODELS = [
  'SaaS',
  'API usage-based',
  'Marketplace',
  'Hardware + Subscription',
  'Enterprise License'
];

export default function InvestorThesisPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<Partial<InvestorProfile>>({
    firmName: '',
    investorType: 'VC',
    bio: '',
    thesis: {
      industries: [],
      stages: [],
      geography: [],
      ticketSizeMin: 0,
      ticketSizeMax: 0,
      maxValuationCap: undefined,
      minRevenue: undefined,
      businessModels: [],
      riskAppetite: 'BALANCED'
    },
    pastInvestments: []
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadMe() {
      try {
        const me = await api.investors.getMe();
        if (me && me.thesis) setFormData(me);
      } catch (err) {
        // No saved thesis yet — keep the empty form so the investor builds their own.
      }
    }
    loadMe();
  }, []);

  const toggleIndustry = (ind: string) => {
    const current = formData.thesis?.industries || [];
    const next = current.includes(ind)
      ? current.filter(i => i !== ind)
      : [...current, ind];
    setFormData({ ...formData, thesis: { ...formData.thesis!, industries: next } });
  };

  const toggleStage = (stgId: any) => {
    const current = (formData.thesis?.stages || []) as any[];
    const next = current.includes(stgId)
      ? current.filter(s => s !== stgId)
      : [...current, stgId];
    setFormData({ ...formData, thesis: { ...formData.thesis!, stages: next as any } });
  };

  const toggleBizModel = (bm: string) => {
    const current = formData.thesis?.businessModels || [];
    const next = current.includes(bm)
      ? current.filter(b => b !== bm)
      : [...current, bm];
    setFormData({ ...formData, thesis: { ...formData.thesis!, businessModels: next } });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      await api.investors.saveThesis(formData);
      setSavedSuccess(true);
      setTimeout(() => {
        router.push('/investor');
      }, 800);
    } catch (err: any) {
      console.error('Save thesis error:', err);
      setErrorMsg(err.message || 'Could not save your thesis. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Top Navigation Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <button onClick={() => router.back()} className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Deal Flow
          </button>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white tracking-tight">
            Investment Thesis & Mandate Builder
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define your fund check limits, target industries, stages, and risk tolerance for precision AI deal matching.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="editorial-card p-6 md:p-8 rounded-xl space-y-8">
        
        {/* Section 1: Firm Identity */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <Briefcase className="w-4 h-4 text-brand-blue" /> 1. Institutional Firm Identity
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Firm Name *</label>
              <input
                type="text"
                required
                value={formData.firmName || ''}
                onChange={e => setFormData({ ...formData, firmName: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Investor Type</label>
              <select
                value={formData.investorType || 'VC'}
                onChange={e => setFormData({ ...formData, investorType: e.target.value as any })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              >
                <option value="VC">Venture Capital Fund (VC)</option>
                <option value="ANGEL">Angel Investor Syndicate</option>
                <option value="FAMILY_OFFICE">Family Office</option>
                <option value="CVC">Corporate VC (CVC)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Firm Bio / Mandate Overview</label>
            <textarea
              rows={3}
              value={formData.bio || ''}
              onChange={e => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Describe your fund strategy, domain focus, and value add..."
              className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
            />
          </div>
        </div>

        {/* Section 2: Target Sectors & Industries */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <Target className="w-4 h-4 text-brand-blue" /> 2. Target Industries & Sector Focus
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Select sectors your fund actively invests in:</p>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_INDUSTRIES.map(ind => {
              const selected = (formData.thesis?.industries || []).includes(ind);
              return (
                <button
                  type="button"
                  key={ind}
                  onClick={() => toggleIndustry(ind)}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all ${
                    selected
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 border border-slate-900 dark:border-white shadow'
                      : 'bg-slate-100 dark:bg-ink-900 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:border-slate-500'
                  }`}
                >
                  {selected ? '✓ ' : '+ '} {ind}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: Funding Stage & Business Models */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <Layers className="w-4 h-4 text-brand-blue" /> 3. Target Stages & Business Models
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-2">Funding Stages</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_STAGES.map(stg => {
                  const selected = ((formData.thesis?.stages || []) as any[]).includes(stg.id);
                  return (
                    <button
                      type="button"
                      key={stg.id}
                      onClick={() => toggleStage(stg.id)}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all ${
                        selected
                          ? 'bg-emerald-600 text-white border border-emerald-500 shadow'
                          : 'bg-slate-100 dark:bg-ink-900 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:border-slate-500'
                      }`}
                    >
                      {stg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-2">Business Models</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_BUSINESS_MODELS.map(bm => {
                  const selected = (formData.thesis?.businessModels || []).includes(bm);
                  return (
                    <button
                      type="button"
                      key={bm}
                      onClick={() => toggleBizModel(bm)}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-all ${
                        selected
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 border border-slate-900 dark:border-white shadow'
                          : 'bg-slate-100 dark:bg-ink-900 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:border-slate-500'
                      }`}
                    >
                      {bm}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Check Size & Valuation Limits */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <DollarSign className="w-4 h-4 text-brand-blue" /> 4. Check Size & Valuation Limits
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Minimum Check Size ($)</label>
              <input
                type="number"
                value={formData.thesis?.ticketSizeMin ?? 500000}
                onChange={e => setFormData({ ...formData, thesis: { ...formData.thesis!, ticketSizeMin: e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0 } })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Maximum Check Size ($)</label>
              <input
                type="number"
                value={formData.thesis?.ticketSizeMax ?? 3000000}
                onChange={e => setFormData({ ...formData, thesis: { ...formData.thesis!, ticketSizeMax: e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0 } })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Maximum Valuation Cap ($)</label>
              <input
                type="number"
                value={formData.thesis?.maxValuationCap ?? 20000000}
                onChange={e => setFormData({ ...formData, thesis: { ...formData.thesis!, maxValuationCap: e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0 } })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Minimum Monthly ARR ($)</label>
              <input
                type="number"
                value={formData.thesis?.minRevenue ?? 10000}
                onChange={e => setFormData({ ...formData, thesis: { ...formData.thesis!, minRevenue: e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0 } })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Risk Appetite & Geography */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            <ShieldAlert className="w-4 h-4 text-brand-blue" /> 5. Risk Profile & Geographic Focus
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Risk Appetite</label>
              <select
                value={formData.thesis?.riskAppetite || 'BALANCED'}
                onChange={e => setFormData({ ...formData, thesis: { ...formData.thesis!, riskAppetite: e.target.value as any } })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              >
                <option value="CONSERVATIVE">Conservative (High ARR, Proven Moats)</option>
                <option value="BALANCED">Balanced (Early ARR + Strong Technical Moat)</option>
                <option value="HIGH_GROWTH">High Growth / Aggressive (Pre-Revenue AI frontier)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Geographic Target Hubs</label>
              <input
                type="text"
                value={(formData.thesis?.geography || []).join(', ')}
                onChange={e => setFormData({
                  ...formData,
                  thesis: {
                    ...formData.thesis!,
                    geography: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  }
                })}
                placeholder="e.g. San Francisco CA, New York NY, Austin TX"
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          {savedSuccess ? (
            <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
              ✓ Thesis Mandate saved successfully! Redirecting...
            </span>
          ) : errorMsg ? (
            <span className="text-xs font-mono font-bold text-rose-500 flex items-center gap-1">
              {errorMsg}
            </span>
          ) : <span />}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all shadow disabled:opacity-50 font-mono"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Thesis...' : 'Save Investment Thesis Mandate'}
          </button>
        </div>
      </form>
    </div>
  );
}
