import { Router } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/authContext.js';

const router = Router();

// Endpoint for NextAuth callback to sync Google user to DB
router.post('/google-sync', async (req, res) => {
  try {
    const { email, name, googleId, avatarUrl } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: { message: 'Email is required' } });
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          googleId: googleId || null,
          avatarUrl: avatarUrl || null,
          role: null, // Role will be chosen on /select-role page if new
        }
      });
    } else if (googleId && !user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId, avatarUrl: avatarUrl || user.avatarUrl }
      });
    }

    return res.json({ success: true, data: user });
  } catch (err: any) {
    console.error('Error in google-sync:', err);
    return res.status(500).json({ success: false, error: { message: err.message || 'Server error' } });
  }
});

// Endpoint for setting user role on /select-role page
router.post('/set-role', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;
    const { role } = req.body;

    if (role !== 'FOUNDER' && role !== 'INVESTOR') {
      return res.status(400).json({ success: false, error: { message: 'Invalid role. Must be FOUNDER or INVESTOR' } });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role }
    });

    // If investor, ensure investor profile exists
    if (role === 'INVESTOR') {
      const existingInv = await prisma.investor.findUnique({ where: { userId } });
      if (!existingInv) {
        await prisma.investor.create({
          data: {
            userId,
            firmName: `${updatedUser.name}'s Fund`,
            investorType: 'VC',
            bio: 'Institutional investor on Fundify OS.',
            thesisJson: {
              industries: ['Enterprise B2B SaaS', 'Healthcare AI', 'Cloud Infrastructure / GenAI'],
              stages: ['PRE_SEED', 'SEED', 'SERIES_A'],
              geography: ['Global'],
              ticketSizeMin: 100000,
              ticketSizeMax: 1000000,
              maxValuationCap: 15000000,
              minRevenue: 0,
              businessModels: ['SaaS'],
              riskAppetite: 'BALANCED'
            },
            pastInvestments: []
          }
        });
      }
    }

    return res.json({ success: true, data: updatedUser });
  } catch (err: any) {
    console.error('Error in set-role:', err);
    return res.status(500).json({ success: false, error: { message: err.message || 'Server error' } });
  }
});

// Endpoint to get current user info
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id }
    });
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }
    return res.json({ success: true, data: user });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: { message: err.message } });
  }
});

export default router;
