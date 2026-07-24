'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { StartupProfile } from '@fundify/shared';
import { uploadImageFile, uploadPdfFile } from '@/lib/uploadMedia';
import { ArrowLeft, ArrowRight, Save, Building2, Sparkles, DollarSign, FileText, Plus, Trash2, CheckCircle2, User, Linkedin, Image as ImageIcon, AlertCircle, Upload } from 'lucide-react';

export default function StartupBuilderPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Visual-only flag: when a step fails validation, highlight its empty required fields.
  const [showErrors, setShowErrors] = useState(false);

  const [formData, setFormData] = useState<Partial<StartupProfile>>({
    companyName: '',
    tagline: '',
    industry: '',
    description: '',
    problem: '',
    solution: '',
    marketSize: '',
    businessModel: '',
    revenue: 0,
    monthlyGrowthRate: 10,
    traction: '',
    fundingStage: 'SEED',
    amountRaising: 1000000,
    valuationCap: 5000000,
    geography: '',
    website: '',
    logoUrl: '',
    pitchDeckUrl: '',
    pitchDeckTextContent: '',
    demoVideoUrl: '',
    teamMembers: [
      { name: '', role: '', bio: '', avatarUrl: '', linkedinUrl: '' }
    ]
  });

  useEffect(() => {
    async function loadMine() {
      try {
        const startup = await api.startups.getMine();
        if (startup) {
          setFormData(startup);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadMine();
  }, []);

  const handleTeamChange = (index: number, field: string, value: string) => {
    const updated = [...(formData.teamMembers || [])];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, teamMembers: updated });
  };

  const handleLogoUpload = async (file: File) => {
    try {
      const res = await uploadImageFile(file);
      setFormData({ ...formData, logoUrl: res.url });
    } catch (err: any) {
      setErrorMsg(err.message || 'Logo image upload failed');
    }
  };

  const handleTeammatePhotoUpload = async (index: number, file: File) => {
    try {
      const res = await uploadImageFile(file);
      handleTeamChange(index, 'avatarUrl', res.url);
    } catch (err: any) {
      setErrorMsg(err.message || 'Image upload failed');
    }
  };

  const handlePitchDeckPdfUpload = async (file: File) => {
    try {
      const res = await uploadPdfFile(file);
      setFormData({
        ...formData,
        pitchDeckUrl: res.url,
        pitchDeckTextContent: res.extractedText || formData.pitchDeckTextContent
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'PDF upload failed');
    }
  };

  const addTeamMember = () => {
    setFormData({
      ...formData,
      teamMembers: [...(formData.teamMembers || []), { name: '', role: '', bio: '', avatarUrl: '', linkedinUrl: '' }]
    });
  };

  const removeTeamMember = (index: number) => {
    if (!window.confirm('Remove this team member? This cannot be undone until you save the form.')) return;
    const updated = [...(formData.teamMembers || [])];
    updated.splice(index, 1);
    setFormData({ ...formData, teamMembers: updated });
  };

  const validateStep = (step: number): boolean => {
    setErrorMsg(null);

    if (step === 1) {
      if (!formData.companyName?.trim()) {
        setErrorMsg('Company Name is required.');
        return false;
      }
      if (!formData.industry?.trim()) {
        setErrorMsg('Industry Sector is required.');
        return false;
      }
      if (!formData.tagline?.trim()) {
        setErrorMsg('One-line Tagline is required.');
        return false;
      }
      if (!formData.geography?.trim()) {
        setErrorMsg('HQ Geography is required.');
        return false;
      }
    }

    if (step === 2) {
      if (!formData.problem?.trim()) {
        setErrorMsg('Problem Statement is required.');
        return false;
      }
      if (!formData.solution?.trim()) {
        setErrorMsg('Solution Architecture is required.');
        return false;
      }
      if (!formData.marketSize?.trim()) {
        setErrorMsg('Market Size (TAM) is required.');
        return false;
      }
    }

    if (step === 3) {
      if (formData.revenue === undefined || formData.revenue < 0) {
        setErrorMsg('Valid Monthly Revenue ($ ARR) is required.');
        return false;
      }
      if (!formData.amountRaising || formData.amountRaising <= 0) {
        setErrorMsg('Target Capital Raise Amount ($) must be greater than 0.');
        return false;
      }
      if (!formData.valuationCap || formData.valuationCap <= 0) {
        setErrorMsg('Valuation Cap ($) must be greater than 0.');
        return false;
      }
      if (!formData.businessModel?.trim()) {
        setErrorMsg('Business Model description is required.');
        return false;
      }
    }

    if (step === 4) {
      if (!formData.pitchDeckTextContent?.trim()) {
        setErrorMsg('Pitch Deck Text Summary is required for AI audit.');
        return false;
      }
      if (!formData.teamMembers || formData.teamMembers.length === 0 || !formData.teamMembers[0].name.trim() || !formData.teamMembers[0].role.trim()) {
        setErrorMsg('At least one founding team member with Name and Role is required.');
        return false;
      }
    }

    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setShowErrors(false);
      setCurrentStep(currentStep + 1);
    } else {
      setShowErrors(true);
    }
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep > currentStep) {
      if (!validateStep(currentStep)) {
        setShowErrors(true);
        return;
      }
    }
    setShowErrors(false);
    setErrorMsg(null);
    setCurrentStep(targetStep);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);

    setSaving(true);
    try {
      let targetId = formData.id;
      if (targetId) {
        await api.startups.update(targetId, formData);
      } else {
        const created = await api.startups.create(formData);
        targetId = created.id;
      }

      // Re-trigger live AI Analysis in background upon saving data room
      try {
        await api.ai.analyzeStartup(targetId);
      } catch (aiErr) {
        console.warn('AI background re-analysis completed with fallback:', aiErr);
      }

      router.push('/founder');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save data room. Please check inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center font-mono text-xs uppercase font-bold text-slate-600 dark:text-slate-400">Loading Data Room...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <button onClick={() => router.back()} className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
          </button>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white">Founder Data Room Builder</h1>
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold">Update pitch deck text, financial metrics, and teammate photo profiles.</p>
        </div>
      </div>

      {/* ERROR BANNER */}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP INDICATORS */}
      <div className="grid grid-cols-4 gap-2 text-xs font-mono">
        {[
          { num: 1, label: 'Identity', icon: Building2 },
          { num: 2, label: 'Market', icon: Sparkles },
          { num: 3, label: 'Financials', icon: DollarSign },
          { num: 4, label: 'Data Room', icon: FileText }
        ].map(s => {
          const Icon = s.icon;
          const isActive = currentStep === s.num;
          const isDone = currentStep > s.num;
          return (
            <button
              key={s.num}
              onClick={() => handleStepClick(s.num)}
              className={`p-3 rounded border text-left flex flex-col justify-between transition-all ${
                isActive
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold border-slate-900 dark:border-white shadow'
                  : isDone
                  ? 'bg-slate-100 dark:bg-ink-900 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  : 'bg-white dark:bg-ink-950 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold">0{s.num}</span>
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <span className="uppercase tracking-wider mt-1 text-[11px] truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* WIZARD FORM */}
      <form onSubmit={handleSubmit} className="editorial-card p-6 md:p-8 rounded-xl space-y-6">
        {/* STEP 1: IDENTITY */}
        {currentStep === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              Step 1: Company Identity, Sector & Optional Logo
            </h2>

            {/* Company Logo Upload Widget (Optional) */}
            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                  {formData.logoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-1.5">
                    Company Brand Logo (Optional)
                    {formData.logoUrl && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Upload your square logo image or paste a Cloudinary URL.
                  </span>
                </div>
              </div>

              <label className="px-3.5 py-1.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer shadow shrink-0">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. QuantumFlow Dynamics"
                  value={formData.companyName || ''}
                  onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-ink-950 border rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 ${showErrors && !formData.companyName?.trim() ? 'border-rose-500' : 'border-slate-300 dark:border-slate-800'}`}
                />
                {showErrors && !formData.companyName?.trim() && (
                  <p className="text-[11px] text-rose-500 font-mono mt-1">Company name is required</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Industry Sector *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Healthcare AI"
                  value={formData.industry || ''}
                  onChange={e => setFormData({ ...formData, industry: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-ink-950 border rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 ${showErrors && !formData.industry?.trim() ? 'border-rose-500' : 'border-slate-300 dark:border-slate-800'}`}
                />
                {showErrors && !formData.industry?.trim() && (
                  <p className="text-[11px] text-rose-500 font-mono mt-1">Industry sector is required</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">One-line Tagline *</label>
              <input
                type="text"
                required
                placeholder="Predictive energy arbitrage platform for industrial microgrids"
                value={formData.tagline || ''}
                onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-ink-950 border rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 ${showErrors && !formData.tagline?.trim() ? 'border-rose-500' : 'border-slate-300 dark:border-slate-800'}`}
              />
              {showErrors && !formData.tagline?.trim() && (
                <p className="text-[11px] text-rose-500 font-mono mt-1">Tagline is required</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">HQ Geography *</label>
                <input
                  type="text"
                  required
                  placeholder="San Francisco, CA"
                  value={formData.geography || ''}
                  onChange={e => setFormData({ ...formData, geography: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-ink-950 border rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 ${showErrors && !formData.geography?.trim() ? 'border-rose-500' : 'border-slate-300 dark:border-slate-800'}`}
                />
                {showErrors && !formData.geography?.trim() && (
                  <p className="text-[11px] text-rose-500 font-mono mt-1">HQ geography is required</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Website URL</label>
                <input
                  type="url"
                  placeholder="https://quantumflow.io"
                  value={formData.website || ''}
                  onChange={e => setFormData({ ...formData, website: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: MARKET & SOLUTION */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              Step 2: Market Opportunity & Solution
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Problem Statement *</label>
              <textarea
                rows={3}
                required
                placeholder="Detail the core market pain point, inefficiencies, and economic impact..."
                value={formData.problem || ''}
                onChange={e => setFormData({ ...formData, problem: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Solution Architecture *</label>
              <textarea
                rows={3}
                required
                placeholder="Detail product capabilities, proprietary AI models, and competitive moat..."
                value={formData.solution || ''}
                onChange={e => setFormData({ ...formData, solution: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Market Size (TAM) *</label>
              <input
                type="text"
                required
                placeholder="$24B Global Smart Grid & Storage Market"
                value={formData.marketSize || ''}
                onChange={e => setFormData({ ...formData, marketSize: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>
          </div>
        )}

        {/* STEP 3: FINANCIALS & RAISE */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              Step 3: Financial Metrics & Target Raise
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Funding Stage *</label>
                <select
                  value={formData.fundingStage || 'SEED'}
                  onChange={e => setFormData({ ...formData, fundingStage: e.target.value as any })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
                >
                  <option value="PRE_SEED">Pre-Seed</option>
                  <option value="SEED">Seed</option>
                  <option value="SERIES_A">Series A</option>
                  <option value="SERIES_B">Series B</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Monthly Revenue ($ ARR / mo) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="25000"
                  value={formData.revenue !== undefined ? formData.revenue : 0}
                  onChange={e => setFormData({ ...formData, revenue: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Target Raise Amount ($) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="2000000"
                  value={formData.amountRaising || ''}
                  onChange={e => setFormData({ ...formData, amountRaising: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Valuation Cap ($) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="10000000"
                  value={formData.valuationCap || ''}
                  onChange={e => setFormData({ ...formData, valuationCap: Number(e.target.value) })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Business Model *</label>
                <input
                  type="text"
                  required
                  placeholder="SaaS subscription + 20% shared savings"
                  value={formData.businessModel || ''}
                  onChange={e => setFormData({ ...formData, businessModel: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: DATA ROOM & DIRECT FILE UPLOADS */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              Step 4: Direct File Uploads & Team Profiles
            </h2>

            {/* Direct PDF Upload Widget */}
            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-brand-blue" /> Upload Pitch Deck PDF File (.pdf)
                </label>
                <label className="px-3 py-1 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow">
                  Select PDF File
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={e => e.target.files?.[0] && handlePitchDeckPdfUpload(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              </div>
              {formData.pitchDeckUrl && (
                <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  ✓ Pitch Deck PDF Attached ({formData.pitchDeckUrl.slice(0, 40)}...)
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Pitch Deck Text Summary / Transcript *</label>
              <textarea
                rows={4}
                required
                placeholder="Paste pitch deck slide text or executive deck transcript here for deep AI evaluation..."
                value={formData.pitchDeckTextContent || ''}
                onChange={e => setFormData({ ...formData, pitchDeckTextContent: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Product Demo Video URL (Loom / Vimeo / YouTube)</label>
              <input
                type="url"
                placeholder="https://vimeo.com/demo"
                value={formData.demoVideoUrl || ''}
                onChange={e => setFormData({ ...formData, demoVideoUrl: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 font-mono"
              />
            </div>

            {/* Founding Team Members with Direct Photo Upload */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white">Founding Team Profiles & Photo Uploads *</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Upload teammate photo files directly and attach LinkedIn profile links.</p>
                </div>
                <button
                  type="button"
                  onClick={addTeamMember}
                  className="px-3 py-1.5 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1 hover:border-slate-500"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Member
                </button>
              </div>

              {formData.teamMembers?.map((m, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-ink-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3 relative">
                  {formData.teamMembers!.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTeamMember(idx)}
                      className="absolute top-3 right-3 text-rose-500 hover:text-rose-600 p-1"
                      title="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div className="flex items-center gap-3">
                    <div className="relative group shrink-0">
                      <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                        {m.avatarUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={m.avatarUrl} alt={m.name || 'Member'} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 text-slate-400" />
                        )}
                      </div>

                      <label className="absolute -bottom-1 -right-1 p-1 rounded-full bg-slate-900 dark:bg-white text-white dark:text-ink-950 cursor-pointer shadow hover:scale-110 transition-transform">
                        <Upload className="w-3 h-3" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => e.target.files?.[0] && handleTeammatePhotoUpload(idx, e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Full Name * (e.g. Dr. Elena Rostova)"
                        value={m.name}
                        onChange={e => handleTeamChange(idx, 'name', e.target.value)}
                        className="bg-white dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Role * (e.g. CEO & Co-founder)"
                        value={m.role}
                        onChange={e => handleTeamChange(idx, 'role', e.target.value)}
                        className="bg-white dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="relative">
                      <ImageIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="url"
                        placeholder="Or Photo Avatar Image URL"
                        value={m.avatarUrl || ''}
                        onChange={e => handleTeamChange(idx, 'avatarUrl', e.target.value)}
                        className="w-full bg-white dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                    <div className="relative">
                      <Linkedin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="url"
                        placeholder="LinkedIn Profile URL"
                        value={m.linkedinUrl || ''}
                        onChange={e => handleTeamChange(idx, 'linkedinUrl', e.target.value)}
                        className="w-full bg-white dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Short Professional Bio & Direct Experience"
                    value={m.bio || ''}
                    onChange={e => handleTeamChange(idx, 'bio', e.target.value)}
                    className="w-full bg-white dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between font-mono text-xs">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => {
              setErrorMsg(null);
              setShowErrors(false);
              setCurrentStep(currentStep - 1);
            }}
            className="px-4 py-2 rounded bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Previous
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-5 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase tracking-wider flex items-center gap-1.5 shadow"
            >
              Next Step <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase tracking-wider flex items-center gap-2 shadow"
            >
              <Save className="w-4 h-4" /> Save Data Room & Re-Analyze AI Score
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
