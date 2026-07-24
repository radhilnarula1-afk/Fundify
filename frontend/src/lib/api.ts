import { StartupProfile, InvestorProfile, MatchResult, StartupAnalysis, InvestmentMemo, DirectMessage, ConversationSummary, DueDiligenceAnswer, UserProfile } from '@fundify/shared';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Read the signed-in identity from the session stored at login. These are sent
 * on every request so the backend can enforce a real per-user identity.
 * When Google OAuth is added, swap these for the verified OAuth token.
 */
export function getSessionHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const id = localStorage.getItem('fundify_user_email') || '';
  const role = localStorage.getItem('fundify_user_role') || '';
  const headers: Record<string, string> = {};
  if (id) headers['x-user-id'] = id;
  if (role) headers['x-user-role'] = role.toUpperCase();
  return headers;
}

async function fetcher<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...getSessionHeaders(),
      ...options?.headers
    },
    ...options
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error?.message || 'API request failed');
  }

  return json.data as T;
}

export const api = {
  startups: {
    getAll: (params?: { stage?: string; industry?: string; maxValuation?: number; minRevenue?: number; search?: string; publishedOnly?: boolean; owned?: boolean }) => {
      const query = new URLSearchParams();
      if (params?.stage) query.append('stage', params.stage);
      if (params?.industry) query.append('industry', params.industry);
      if (params?.maxValuation) query.append('maxValuation', params.maxValuation.toString());
      if (params?.minRevenue) query.append('minRevenue', params.minRevenue.toString());
      if (params?.search) query.append('search', params.search);
      if (params?.publishedOnly !== undefined) query.append('publishedOnly', params.publishedOnly.toString());
      if (params?.owned) query.append('owned', 'true');
      return fetcher<StartupProfile[]>(`/startups?${query.toString()}`);
    },
    getById: (id: string) => fetcher<StartupProfile>(`/startups/${id}`),
    getMine: () => fetcher<StartupProfile>(`/startups/mine`),
    create: (data: Partial<StartupProfile>) => fetcher<StartupProfile>('/startups', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<StartupProfile>) => fetcher<StartupProfile>(`/startups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    publish: (id: string, isPublished: boolean) => fetcher<StartupProfile>(`/startups/${id}/publish`, { method: 'POST', body: JSON.stringify({ isPublished }) })
  },
  investors: {
    getMe: () => fetcher<InvestorProfile>('/investors/me'),
    saveThesis: (data: Partial<InvestorProfile>) => fetcher<InvestorProfile>('/investors', { method: 'POST', body: JSON.stringify(data) }),
    getMatches: (startupId: string) => fetcher<MatchResult[]>(`/investors/matches?startupId=${startupId}`),
    getWatchlist: () => fetcher<string[]>('/investors/watchlist'),
    toggleWatchlist: (startupId: string) => fetcher<{ isWatchlisted: boolean }>(`/investors/watchlist/${startupId}`, { method: 'POST' })
  },
  ai: {
    analyzeStartup: (startupId: string) => fetcher<StartupAnalysis>('/ai/analyze-startup', { method: 'POST', body: JSON.stringify({ startupId }) }),
    generateMemo: (startupId: string, investorId: string) => fetcher<InvestmentMemo>('/ai/generate-memo', { method: 'POST', body: JSON.stringify({ startupId, investorId }) }),
    askDueDiligence: (startupId: string, question: string) => fetcher<DueDiligenceAnswer>('/ai/due-diligence', { method: 'POST', body: JSON.stringify({ startupId, question }) })
  },
  messages: {
    getConversations: (userId: string) => fetcher<ConversationSummary[]>(`/messages/conversations?userId=${encodeURIComponent(userId)}`),
    getThread: (userId: string, recipientId: string) => fetcher<DirectMessage[]>(`/messages/thread/${encodeURIComponent(recipientId)}?userId=${encodeURIComponent(userId)}`),
    send: (senderId: string, recipientId: string, content: string, startupId?: string) => fetcher<DirectMessage>('/messages/send', { method: 'POST', body: JSON.stringify({ senderId, recipientId, content, startupId }) })
  },
  users: {
    getProfile: () => fetcher<UserProfile>('/users/profile'),
    saveProfile: (data: Partial<UserProfile>) => fetcher<UserProfile>('/users/profile', { method: 'POST', body: JSON.stringify(data) })
  },
  network: {
    getAll: () => fetcher<UserProfile[]>('/network')
  }
};
