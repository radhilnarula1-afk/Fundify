'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { StartupProfile } from '@fundify/shared';
import { uploadImageFile, uploadPdfFile } from '@/lib/uploadMedia';
import { ArrowLeft, ArrowRight, Save, Building2, Sparkles, DollarSign, FileText, Plus, Trash2, CheckCircle2, User, Linkedin, Image as ImageIcon, AlertCircle, Upload } from 'lucide-react';

export default function RegisterNewStartupPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0); // 0 = Intro Overview, 1-4 = Wizard Steps
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      setCurrentStep(currentStep + 1);
    }
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep > currentStep) {
      if (!validateStep(currentStep)) return;
    }
    setErrorMsg(null);
    setCurrentStep(targetStep);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setSaving(true);
    try {
      const created = await api.startups.create(formData);
      await api.startups.publish(created.id, true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('myStartupId', created.id);
      }
      router.push('/founder');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to register startup. Please check inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <button onClick={() => router.back()} className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
          </button>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white">Register Startup Data Room</h1>
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold">Submit company parameters to generate your AI Pitch Audit & VC Listing.</p>
        </div>
      </div>

      {/* ERROR BANNER */}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 0: OVERVIEW */}
      {currentStep === 0 && (
        <div className="editorial-card p-6 md:p-8 rounded-xl space-y-6 border border-slate-200 dark:border-slate-800 animate-fadeIn">
          <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="w-10 h-10 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold uppercase text-slate-900 dark:text-white">What Information Does Our AI Require?</h2>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400">Our Fundify AI engine evaluates your pitch across 4 key operational pillars:</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-brand-blue" /> 1. Company Identity & Logo
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Company name, tagline, logo (optional), primary sector, geography, and web presence.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-blue" /> 2. Market & Solution
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Problem statement, solution architecture, TAM market size, and proprietary moat.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-brand-blue" /> 3. Financial Metrics
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Funding stage, monthly ARR ($), MoM growth rate, target raise, and valuation cap.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-mono font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-blue" /> 4. Direct File Uploads
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload Pitch Deck PDF, Product Demo Video link, and Co-founder photo avatars directly!
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end font-mono">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all"
            >
              Start Registration <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP INDICATORS */}
      {currentStep > 0 && (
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
      )}

      {/* WIZARD FORM */}
      {currentStep > 0 && (
        <form onSubmit={handleSubmit} className="editorial-card p-6 md:p-8 rounded-xl space-y-6">
          {/* STEP 1: IDENTITY */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Step 1: Company Identity, Sector & Optional Logo
                </h2>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">Fill in company basics to begin.</p>
              </div>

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
                    <span className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white block">
                      Company Brand Logo (Optional)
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
                    className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Industry Sector *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Healthcare AI"
                    value={formData.industry || ''}
                    onChange={e => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                  />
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
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                />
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
                    className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
                  />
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
              onClick={() => {
                setErrorMsg(null);
                setCurrentStep(currentStep - 1);
              }}
              className="px-4 py-2 rounded bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white font-bold uppercase tracking-wider flex items-center gap-1.5"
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
                <Save className="w-4 h-4" /> Submit & Compute AI Score
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
