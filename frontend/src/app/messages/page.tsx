'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { DirectMessage, ConversationSummary } from '@fundify/shared';
import { Send, ShieldCheck } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useToast } from '@/components/Toast';

function MessagesContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const paramRecipientId = searchParams.get('recipientId');
  const paramStartupName = searchParams.get('name');
  const paramStartupId = searchParams.get('startupId');

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeRecipient, setActiveRecipient] = useState<string>(paramRecipientId || '');
  const [thread, setThread] = useState<DirectMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  // Active authenticated user identity (from the session established at login)
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Refs so the single long-lived socket handler always sees current values
  const activeRecipientRef = useRef(activeRecipient);
  const currentUserIdRef = useRef(currentUserId);
  useEffect(() => { activeRecipientRef.current = activeRecipient; }, [activeRecipient]);
  useEffect(() => { currentUserIdRef.current = currentUserId; }, [currentUserId]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('fundify_user_email');
      if (stored) setCurrentUserId(stored);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (!currentUserId) return;
    // One persistent connection per signed-in user; switching conversations
    // does NOT tear down the socket.
    const socket: Socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000');

    socket.on('connect', () => {
      socket.emit('join', currentUserId);
    });

    socket.on('message', (newMsg: DirectMessage) => {
      const me = currentUserIdRef.current;
      const active = activeRecipientRef.current;
      if (
        (newMsg.senderId === me && newMsg.recipientId === active) ||
        (newMsg.senderId === active && newMsg.recipientId === me)
      ) {
        setThread(prev => (prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg]));
      }

      api.messages.getConversations(me)
        .then(setConversations)
        .catch(err => console.error('Failed to sync conversations:', err));
    });

    return () => {
      socket.disconnect();
    };
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) return;
    async function loadConversations() {
      try {
        let summaries = await api.messages.getConversations(currentUserId);

        // If arriving from a "Message Founder" deep link, ensure the target
        // thread is present in the sidebar even before the first message.
        if (paramRecipientId) {
          const exists = summaries.some(s => s.participantId === paramRecipientId);
          if (!exists) {
            const newConv: ConversationSummary = {
              participantId: paramRecipientId,
              participantName: paramStartupName ? `${paramStartupName} (Founder)` : 'New Conversation',
              participantRole: 'FOUNDER',
              startupId: paramStartupId || undefined,
              startupName: paramStartupName || undefined,
              unreadCount: 0
            };
            summaries = [newConv, ...summaries];
          }
          setActiveRecipient(paramRecipientId);
        } else if (summaries.length > 0 && !activeRecipient) {
          setActiveRecipient(summaries[0].participantId);
        }

        setConversations(summaries);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId, paramRecipientId, paramStartupName, paramStartupId]);

  useEffect(() => {
    if (!activeRecipient || !currentUserId) return;
    let active = true;

    async function loadThread() {
      try {
        const msgs = await api.messages.getThread(currentUserId, activeRecipient);
        if (active) setThread(msgs);
      } catch (err) {
        console.error(err);
      }
    }
    loadThread();
    return () => { active = false; };
  }, [activeRecipient, currentUserId]);

  const activeConvForSend = conversations.find(c => c.participantId === activeRecipient);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRecipient || !currentUserId) return;

    const content = inputText;
    setInputText('');

    try {
      const startupId = paramStartupId || activeConvForSend?.startupId || undefined;
      const newMsg = await api.messages.send(currentUserId, activeRecipient, content, startupId);
      setThread(prev => [...prev, newMsg]);
      showToast('Message sent');

      // Update sidebar conversation preview
      setConversations(prev => {
        return prev.map(c => {
          if (c.participantId === activeRecipient) {
            return {
              ...c,
              lastMessage: newMsg
            };
          }
          return c;
        });
      });
    } catch (err) {
      console.error(err);
    }
  };

  const activeConv = conversations.find(c => c.participantId === activeRecipient);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Direct Deal Room Chat
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">Encrypted direct messaging between verified founders and investors.</p>
        </div>
      </div>

      <div className="editorial-card rounded-xl border border-slate-200 dark:border-slate-800 h-[620px] flex overflow-hidden">
        {/* Left Conversation List */}
        <div className="w-1/3 border-r border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50 dark:bg-ink-950/60 overflow-y-auto">
          <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400 mb-2">Active Conversations</h2>
          {conversations.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-slate-500">Start a conversation with an investor.</div>
          ) : (
            conversations.map(c => (
              <button
                key={c.participantId}
                onClick={() => setActiveRecipient(c.participantId)}
                className={`w-full text-left p-3 rounded border transition-all ${
                  activeRecipient === c.participantId
                    ? 'bg-slate-200 dark:bg-ink-900 border-slate-400 dark:border-slate-600'
                    : 'bg-white dark:bg-ink-950 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start mb-1 font-mono text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">{c.participantName}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-500">
                    {c.lastMessage?.createdAt ? new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-bold mb-1">{c.startupName || 'Deal Discussion'}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{c.lastMessage?.content || 'No messages yet'}</p>
              </button>
            ))
          )}
        </div>

        {/* Right Chat Thread */}
        <div className="flex-1 flex flex-col justify-between bg-slate-100/50 dark:bg-ink-900/40">
          {/* Thread Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-ink-950">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {activeConv?.participantName || (paramStartupName ? `${paramStartupName} Founder` : activeRecipient)}
              </h3>
              <p className="text-[10px] font-mono uppercase text-brand-blue flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3 h-3" /> Encrypted Direct Deal Room
              </p>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {thread.length === 0 ? (
              <div className="py-16 text-center text-xs font-mono text-slate-500">
                Start the conversation with {activeConv?.participantName || 'this founder'}.
              </div>
            ) : (
              thread.map(m => {
                const isMine = m.senderId === currentUserId;
                return (
                  <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-md p-3.5 rounded-lg text-xs space-y-1 ${
                      isMine
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-medium shadow'
                        : 'bg-white dark:bg-ink-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                    }`}>
                      <p className="leading-relaxed font-sans">{m.content}</p>
                      <span className={`text-[9px] font-mono block text-right ${isMine ? 'text-slate-300 dark:text-ink-950/70' : 'text-slate-500 dark:text-slate-400'}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-ink-950 flex gap-3">
            <input
              type="text"
              placeholder="Write direct message to deal participant..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              className="flex-1 bg-slate-50 dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-slate-600 font-mono"
            />
            <button
              type="submit"
              className="bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold px-5 py-2.5 rounded text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all font-mono shadow"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs font-mono text-slate-500 uppercase font-bold">Loading deal room messaging...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
