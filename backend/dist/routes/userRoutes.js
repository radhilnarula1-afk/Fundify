"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const authContext_js_1 = require("../middleware/authContext.js");
const router = (0, express_1.Router)();
const DATA_FILE = path_1.default.join(process.cwd(), 'data', 'profiles.json');
/** Profiles are persisted per-user: { [userId]: UserProfile }. */
function loadProfiles() {
    try {
        if (fs_1.default.existsSync(DATA_FILE)) {
            return JSON.parse(fs_1.default.readFileSync(DATA_FILE, 'utf-8'));
        }
    }
    catch (err) {
        console.error('Error loading profiles.json:', err);
    }
    return {};
}
function saveProfiles(map) {
    try {
        const dir = path_1.default.dirname(DATA_FILE);
        if (!fs_1.default.existsSync(dir))
            fs_1.default.mkdirSync(dir, { recursive: true });
        fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(map, null, 2), 'utf-8');
    }
    catch (err) {
        console.error('Error saving profiles.json:', err);
    }
}
let profiles = loadProfiles();
function emptyProfile(userId, role) {
    return {
        id: userId,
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
    };
}
router.get('/profile', authContext_js_1.requireAuth, (req, res) => {
    const userId = req.user.id;
    const role = req.user.role === 'INVESTOR' ? 'INVESTOR' : 'FOUNDER';
    const profile = profiles[userId] || emptyProfile(userId, role);
    res.json({ success: true, data: profile });
});
router.post('/profile', authContext_js_1.requireAuth, (req, res) => {
    const userId = req.user.id;
    const role = req.user.role === 'INVESTOR' ? 'INVESTOR' : 'FOUNDER';
    const base = profiles[userId] || emptyProfile(userId, role);
    const updated = {
        ...base,
        ...req.body,
        id: userId, // identity is server-owned, never client-set
        role: base.role || role,
        updatedAt: new Date().toISOString()
    };
    profiles[userId] = updated;
    saveProfiles(profiles);
    res.json({ success: true, data: updated });
});
exports.default = router;
