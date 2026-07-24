'use client';

import React, { useState } from 'react';
import { api } from '../lib/api';
import { DueDiligenceAnswer } from '@fundify/shared';
import { X, Search, FileCheck, Sparkles, Loader2, AlertCircle } from 'lucide-react';

interface DueDiligenceModalProps {
  startupId: string;
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const DueDiligenceModal: React.FC<DueDiligenceModalProps> = ({ startupId, companyName, isOpen, onClose }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<DueDiligenceAnswer | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.ai.askDueDiligence(startupId, question);
      setAnswer(res);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'The AI assistant is unavailable right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-ink-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto editorial-card rounded-xl p-6 md:p-8 border border-slate-300 dark:border-slate-700 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded bg-slate-100 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-slate-900 dark:text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold uppercase tracking-tight text-slate-900 dark:text-white">AI Data Room Q&A Assistant</h2>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">Ask due-diligence questions grounded exclusively in {companyName}&apos;s uploaded data room docs.</p>
          </div>
        </div>

        <form onSubmit={handleAsk} className="mb-6 flex gap-2">
          <input
            type="text"
            placeholder="e.g. What are the HIPAA compliance measures and gross margins?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 bg-slate-50 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 rounded px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-slate-600 font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold px-5 py-2.5 rounded text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow disabled:opacity-50 font-mono"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Ask AI
          </button>
        </form>

        {errorMsg && (
          <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {answer && (
          <div className="space-y-4 text-xs animate-fadeIn font-mono">
            <div className="bg-slate-50 dark:bg-ink-950 p-4 rounded border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold uppercase text-slate-900 dark:text-white mb-2 flex items-center justify-between gap-1.5 font-sans">
                <span className="flex items-center gap-1.5"><FileCheck className="w-4 h-4" /> Grounded Analysis</span>
                {typeof answer.confidenceScore === 'number' && (
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-normal">
                    Confidence: {(answer.confidenceScore * 100).toFixed(0)}%
                  </span>
                )}
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans">{answer.answer}</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider mb-2">Verified Document Excerpts & Citations</h4>
              <div className="space-y-2">
                {answer.sources.map((src, idx) => (
                  <div key={idx} className="bg-slate-100 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px]">
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white text-xs mb-1">
                      <span>📄 {src.documentName}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Score: {(src.relevanceScore * 100).toFixed(0)}% match</span>
                    </div>
                    <p className="italic text-slate-600 dark:text-slate-300">&quot;{src.excerpt}&quot;</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
