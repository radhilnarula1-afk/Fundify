import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { UserProfile } from '@fundify/shared';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

const DATA_FILE = path.join(process.cwd(), 'data', 'profiles.json');

/** Profiles are persisted per-user: { [userId]: UserProfile }. */
function loadProfiles(): Record<string, UserProfile> {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error loading profiles.json:', err);
  }
  return {};
}

function saveProfiles(map: Record<string, UserProfile>) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(map, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving profiles.json:', err);
  }
}

let profiles: Record<string, UserProfile> = loadProfiles();

function emptyProfile(userId: string, role: UserProfile['role']): UserProfile {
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

router.get('/profile', requireAuth, (req, res) => {
  const userId = req.user!.id;
  const role = req.user!.role === 'INVESTOR' ? 'INVESTOR' : 'FOUNDER';
  const profile = profiles[userId] || emptyProfile(userId, role);
  res.json({ success: true, data: profile });
});

router.post('/profile', requireAuth, (req, res) => {
  const userId = req.user!.id;
  const role = req.user!.role === 'INVESTOR' ? 'INVESTOR' : 'FOUNDER';
  const base = profiles[userId] || emptyProfile(userId, role);
  const updated: UserProfile = {
    ...base,
    ...req.body,
    id: userId, // identity is server-owned, never client-set
    role: base.role || role,
    updatedAt: new Date().toISOString()
  } as UserProfile;
  profiles[userId] = updated;
  saveProfiles(profiles);
  res.json({ success: true, data: updated });
});

export default router;
