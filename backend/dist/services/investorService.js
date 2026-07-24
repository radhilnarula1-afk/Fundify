"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestorService = void 0;
const mockData_js_1 = require("../fixtures/mockData.js");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const DATA_FILE = path_1.default.join(process.cwd(), 'data', 'investors.json');
const WATCHLIST_FILE = path_1.default.join(process.cwd(), 'data', 'watchlist.json');
function loadInvestors() {
    try {
        if (fs_1.default.existsSync(DATA_FILE)) {
            return JSON.parse(fs_1.default.readFileSync(DATA_FILE, 'utf-8'));
        }
    }
    catch (err) {
        console.error('Error loading investors.json:', err);
    }
    return [...mockData_js_1.MOCK_INVESTORS];
}
function saveInvestors(list) {
    try {
        const dir = path_1.default.dirname(DATA_FILE);
        if (!fs_1.default.existsSync(dir))
            fs_1.default.mkdirSync(dir, { recursive: true });
        fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
    }
    catch (err) {
        console.error('Error saving investors.json:', err);
    }
}
/**
 * Watchlists are stored per-user: { [userId]: string[] of startupIds }.
 * Legacy format (a bare array) is migrated to the seed investor on load.
 */
function loadWatchlists() {
    try {
        if (fs_1.default.existsSync(WATCHLIST_FILE)) {
            const parsed = JSON.parse(fs_1.default.readFileSync(WATCHLIST_FILE, 'utf-8'));
            if (Array.isArray(parsed)) {
                return { 'investor-user-1': parsed };
            }
            return parsed;
        }
    }
    catch (err) {
        console.error('Error loading watchlist.json:', err);
    }
    return {};
}
function saveWatchlists(map) {
    try {
        const dir = path_1.default.dirname(WATCHLIST_FILE);
        if (!fs_1.default.existsSync(dir))
            fs_1.default.mkdirSync(dir, { recursive: true });
        fs_1.default.writeFileSync(WATCHLIST_FILE, JSON.stringify(map, null, 2), 'utf-8');
    }
    catch (err) {
        console.error('Error saving watchlist.json:', err);
    }
}
let investorsStore = loadInvestors();
let watchlists = loadWatchlists();
class InvestorService {
    static async getById(id) {
        return investorsStore.find(i => i.id === id) || null;
    }
    static async getAll() {
        return investorsStore;
    }
    /**
     * Returns the investor profile owned by this user, or null if they have not
     * built a thesis yet (so the UI can show an empty mandate, not someone else's).
     */
    static async getByUserId(userId) {
        return investorsStore.find(i => i.userId === userId) || null;
    }
    static async createOrUpdate(userId, input) {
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
        const newInvestor = {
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
    static async toggleWatchlist(userId, startupId) {
        const current = new Set(watchlists[userId] || []);
        let isWatchlisted = false;
        if (current.has(startupId)) {
            current.delete(startupId);
        }
        else {
            current.add(startupId);
            isWatchlisted = true;
        }
        watchlists[userId] = Array.from(current);
        saveWatchlists(watchlists);
        return { isWatchlisted };
    }
    static async getWatchlist(userId) {
        return watchlists[userId] || [];
    }
}
exports.InvestorService = InvestorService;
