import { InvestorProfile, CreateInvestorInput } from '@fundify/shared';
import { MOCK_INVESTORS } from '../fixtures/mockData.js';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'investors.json');
const WATCHLIST_FILE = path.join(process.cwd(), 'data', 'watchlist.json');

function loadInvestors(): InvestorProfile[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error loading investors.json:', err);
  }
  return [...MOCK_INVESTORS];
}

function saveInvestors(list: InvestorProfile[]) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving investors.json:', err);
  }
}

/**
 * Watchlists are stored per-user: { [userId]: string[] of startupIds }.
 * Legacy format (a bare array) is migrated to the seed investor on load.
 */
function loadWatchlists(): Record<string, string[]> {
  try {
    if (fs.existsSync(WATCHLIST_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(WATCHLIST_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        return { 'investor-user-1': parsed };
      }
      return parsed as Record<string, string[]>;
    }
  } catch (err) {
    console.error('Error loading watchlist.json:', err);
  }
  return {};
}

function saveWatchlists(map: Record<string, string[]>) {
  try {
    const dir = path.dirname(WATCHLIST_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(WATCHLIST_FILE, JSON.stringify(map, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving watchlist.json:', err);
  }
}

let investorsStore: InvestorProfile[] = loadInvestors();
let watchlists: Record<string, string[]> = loadWatchlists();

export class InvestorService {
  static async getById(id: string): Promise<InvestorProfile | null> {
    return investorsStore.find(i => i.id === id) || null;
  }

  static async getAll(): Promise<InvestorProfile[]> {
    return investorsStore;
  }

  /**
   * Returns the investor profile owned by this user, or null if they have not
   * built a thesis yet (so the UI can show an empty mandate, not someone else's).
   */
  static async getByUserId(userId: string): Promise<InvestorProfile | null> {
    return investorsStore.find(i => i.userId === userId) || null;
  }

  static async createOrUpdate(userId: string, input: CreateInvestorInput): Promise<InvestorProfile> {
    const existingIndex = investorsStore.findIndex(i => i.userId === userId);

    if (existingIndex !== -1) {
      investorsStore[existingIndex] = {
        ...investorsStore[existingIndex],
        ...input,
        updatedAt: new Date().toISOString()
      };
      saveInvestors(investorsStore);
      return investorsStore[existingIndex];
    }

    const newInvestor: InvestorProfile = {
      ...input,
      id: `investor-${Date.now()}`,
      userId,
      verificationStatus: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    investorsStore.push(newInvestor);
    saveInvestors(investorsStore);
    return newInvestor;
  }

  static async toggleWatchlist(userId: string, startupId: string): Promise<{ isWatchlisted: boolean }> {
    const current = new Set(watchlists[userId] || []);
    let isWatchlisted = false;
    if (current.has(startupId)) {
      current.delete(startupId);
    } else {
      current.add(startupId);
      isWatchlisted = true;
    }
    watchlists[userId] = Array.from(current);
    saveWatchlists(watchlists);
    return { isWatchlisted };
  }

  static async getWatchlist(userId: string): Promise<string[]> {
    return watchlists[userId] || [];
  }
}
