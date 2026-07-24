'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserProfile } from '@fundify/shared';
import { api } from '@/lib/api';
import { uploadImageFile } from '@/lib/uploadMedia';
import { User, ShieldCheck, Camera, Save, Linkedin, Globe, Building2, MapPin, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';

interface ProfileEditorProps {
  role: 'FOUNDER' | 'INVESTOR';
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ role }) => {
  const isInvestor = role === 'INVESTOR';

  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    name: '',
    role,
    title: '',
    company: '',
    avatarUrl: '',
    bio: '',
    location: '',
    linkedinUrl: '',
    website: '',
    skillsOrFocus: [],
    isVerified: false,
    createdAt: new Date().toISOString()
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const remote = await api.users.getProfile();
        if (remote) setProfile(prev => ({ ...prev, ...remote, role: remote.role || prev.role }));
      } catch (err) {
        console.warn('Profile fetch failed, using local draft if present:', err);
        const local = localStorage.getItem('fundify_user_profile');
        if (local) {
          try {
            setProfile(JSON.parse(local));
          } catch (e) {
            console.error(e);
          }
        }
      }
    }
    fetchProfile();
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setErrorMsg(null);
      setAvatarUploading(true);
      try {
        const res = await uploadImageFile(e.target.files[0]);
        setProfile(p => ({ ...p, avatarUrl: res.url }));
      } catch (err: any) {
        setErrorMsg(err.message || 'Avatar upload failed. Please try a different image.');
      } finally {
        setAvatarUploading(false);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const updated = await api.users.saveProfile(profile);
      setProfile(updated);
      localStorage.setItem('fundify_user_profile', JSON.stringify(updated));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Could not save your profile. Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const companyLabel = isInvestor ? 'Firm / Fund' : 'Company';
  const titleLabel = isInvestor ? 'Title / Role at Firm' : 'Title / Position';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white flex items-center gap-2">
            {isInvestor ? 'Investor Identity Profile' : 'Founder Identity Profile'}
          </h1>
          <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
            Manage your institutional {isInvestor ? 'investor' : 'founder'} credentials, bio, and network profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/network"
            className="px-4 py-2 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 font-mono text-xs font-bold uppercase text-slate-900 dark:text-white tracking-wider flex items-center gap-1.5"
          >
            Browse Network Directory <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile saved successfully.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Avatar & badges */}
        <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-6 text-center flex flex-col items-center justify-between">
          <div className="space-y-4 w-full flex flex-col items-center">
            <div className="relative group">
              <div className="w-28 h-28 rounded-full bg-slate-200 dark:bg-ink-900 border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shadow">
                {profile.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-slate-400" />
                )}
              </div>

              <label className="absolute bottom-0 right-0 p-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow cursor-pointer hover:scale-105 transition-transform">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>

            {avatarUploading && <p className="text-[10px] font-mono text-slate-500">Uploading photo…</p>}

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{profile.name || 'Your Name'}</h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {[profile.title, profile.company].filter(Boolean).join(' • ') || 'Complete your profile below'}
              </p>
            </div>

            {profile.isVerified ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 font-mono text-[10px] text-brand-blue font-bold uppercase">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified {isInvestor ? 'Investor' : 'Founder'}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
                Verification Pending
              </div>
            )}
          </div>

          <div className="w-full pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono text-left">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {profile.location || '—'}
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-slate-400" /> {profile.company || '—'}
            </div>
          </div>
        </div>

        {/* Right: editable fields */}
        <div className="md:col-span-2 editorial-card p-6 md:p-8 rounded-xl space-y-6 border border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
            Professional Profile Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">{titleLabel}</label>
              <input
                type="text"
                value={profile.title}
                onChange={e => setProfile({ ...profile, title: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">{companyLabel}</label>
              <input
                type="text"
                value={profile.company}
                onChange={e => setProfile({ ...profile, company: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">{isInvestor ? 'Primary Location' : 'HQ Location'}</label>
              <input
                type="text"
                value={profile.location}
                onChange={e => setProfile({ ...profile, location: e.target.value })}
                className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">
              {isInvestor ? 'Investment Focus & Background' : 'Professional Bio & Direct Expertise'}
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={e => setProfile({ ...profile, bio: e.target.value })}
              className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-slate-600 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">LinkedIn URL</label>
              <div className="relative">
                <Linkedin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="url"
                  value={profile.linkedinUrl || ''}
                  onChange={e => setProfile({ ...profile, linkedinUrl: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1 font-mono">Website URL</label>
              <div className="relative">
                <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="url"
                  value={profile.website || ''}
                  onChange={e => setProfile({ ...profile, website: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end font-mono">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow disabled:opacity-60"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Profile Details'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
