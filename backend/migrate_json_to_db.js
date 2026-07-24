import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const DATA_DIR = path.join(process.cwd(), 'data');

async function migrate() {
  console.log('🚀 Starting migration of JSON data to PostgreSQL DB...');

  // 1. Migrate Profiles
  const profilesPath = path.join(DATA_DIR, 'profiles.json');
  if (fs.existsSync(profilesPath)) {
    try {
      const profilesMap = JSON.parse(fs.readFileSync(profilesPath, 'utf-8'));
      console.log(`📦 Found ${Object.keys(profilesMap).length} profiles to migrate...`);
      for (const [userId, profile] of Object.entries(profilesMap)) {
        await prisma.user.upsert({
          where: { email: profile.id || userId },
          update: {
            name: profile.name || 'User',
            role: profile.role || 'FOUNDER',
            title: profile.title || null,
            company: profile.company || null,
            avatarUrl: profile.avatarUrl || null,
            bio: profile.bio || null,
            location: profile.location || null,
            linkedinUrl: profile.linkedinUrl || null,
            website: profile.website || null,
            skillsOrFocus: profile.skillsOrFocus || []
          },
          create: {
            id: profile.id || userId,
            email: profile.id || userId,
            name: profile.name || 'User',
            role: profile.role || 'FOUNDER',
            title: profile.title || null,
            company: profile.company || null,
            avatarUrl: profile.avatarUrl || null,
            bio: profile.bio || null,
            location: profile.location || null,
            linkedinUrl: profile.linkedinUrl || null,
            website: profile.website || null,
            skillsOrFocus: profile.skillsOrFocus || []
          }
        });
        console.log(`  ✓ Migrated profile for ${profile.id || userId}`);
      }
    } catch (err) {
      console.error('Error migrating profiles:', err);
    }
  }

  // 2. Migrate Investors
  const investorsPath = path.join(DATA_DIR, 'investors.json');
  if (fs.existsSync(investorsPath)) {
    try {
      const investorsList = JSON.parse(fs.readFileSync(investorsPath, 'utf-8'));
      console.log(`📦 Found ${investorsList.length} investors to migrate...`);
      for (const inv of investorsList) {
        // Ensure user exists
        await prisma.user.upsert({
          where: { id: inv.userId },
          update: { role: 'INVESTOR' },
          create: {
            id: inv.userId,
            email: inv.userId.includes('@') ? inv.userId : `${inv.userId}@vanguard.vc`,
            name: inv.firmName || 'Investor User',
            role: 'INVESTOR'
          }
        });

        await prisma.investor.upsert({
          where: { id: inv.id },
          update: {
            firmName: inv.firmName,
            investorType: inv.investorType || 'VC',
            bio: inv.bio || '',
            website: inv.website || null,
            linkedinUrl: inv.linkedinUrl || null,
            verificationStatus: inv.verificationStatus || 'VERIFIED',
            thesisJson: inv.thesis || {},
            pastInvestments: inv.pastInvestments || []
          },
          create: {
            id: inv.id,
            userId: inv.userId,
            firmName: inv.firmName,
            investorType: inv.investorType || 'VC',
            bio: inv.bio || '',
            website: inv.website || null,
            linkedinUrl: inv.linkedinUrl || null,
            verificationStatus: inv.verificationStatus || 'VERIFIED',
            thesisJson: inv.thesis || {},
            pastInvestments: inv.pastInvestments || []
          }
        });
        console.log(`  ✓ Migrated investor ${inv.id} (${inv.firmName})`);
      }
    } catch (err) {
      console.error('Error migrating investors:', err);
    }
  }

  // 3. Migrate Watchlist
  const watchlistPath = path.join(DATA_DIR, 'watchlist.json');
  if (fs.existsSync(watchlistPath)) {
    try {
      const watchlistMap = JSON.parse(fs.readFileSync(watchlistPath, 'utf-8'));
      console.log(`📦 Migrating watchlists...`);
      for (const [userId, startupIds] of Object.entries(watchlistMap)) {
        // Find investor record for userId
        let investor = await prisma.investor.findUnique({ where: { userId } });
        if (!investor) {
          const invId = `inv-${userId.replace(/[^a-zA-Z0-9]/g, '-')}`;
          await prisma.user.upsert({
            where: { id: userId },
            update: { role: 'INVESTOR' },
            create: {
              id: userId,
              email: userId.includes('@') ? userId : `${userId}@user.com`,
              name: 'Investor User',
              role: 'INVESTOR'
            }
          });
          investor = await prisma.investor.create({
            data: {
              id: invId,
              userId: userId,
              firmName: 'Angel / Individual Investor',
              investorType: 'ANGEL',
              bio: '',
              thesisJson: {},
              pastInvestments: []
            }
          });
        }

        for (const startupId of startupIds) {
          const startup = await prisma.startup.findUnique({ where: { id: startupId } });
          if (startup) {
            await prisma.watchlist.upsert({
              where: {
                investorId_startupId: { investorId: investor.id, startupId }
              },
              update: {},
              create: {
                investorId: investor.id,
                startupId
              }
            });
            console.log(`  ✓ Watchlisted ${startupId} for investor ${investor.id}`);
          }
        }
      }
    } catch (err) {
      console.error('Error migrating watchlist:', err);
    }
  }

  // 4. Migrate Messages
  const messagesPath = path.join(DATA_DIR, 'messages.json');
  if (fs.existsSync(messagesPath)) {
    try {
      const messagesList = JSON.parse(fs.readFileSync(messagesPath, 'utf-8'));
      console.log(`📦 Found ${messagesList.length} messages to migrate...`);
      for (const msg of messagesList) {
        // Ensure sender and recipient users exist in DB
        await prisma.user.upsert({
          where: { id: msg.senderId },
          update: {},
          create: {
            id: msg.senderId,
            email: msg.senderId.includes('@') ? msg.senderId : `${msg.senderId}@fundify.os`,
            name: msg.senderId,
            role: 'FOUNDER'
          }
        });
        await prisma.user.upsert({
          where: { id: msg.recipientId },
          update: {},
          create: {
            id: msg.recipientId,
            email: msg.recipientId.includes('@') ? msg.recipientId : `${msg.recipientId}@fundify.os`,
            name: msg.recipientId,
            role: 'INVESTOR'
          }
        });

        // Check if startup exists if startupId is specified
        let startupId = msg.startupId || null;
        if (startupId) {
          const s = await prisma.startup.findUnique({ where: { id: startupId } });
          if (!s) startupId = null;
        }

        await prisma.message.upsert({
          where: { id: msg.id },
          update: {
            content: msg.content,
            read: msg.read || false,
            startupId: startupId
          },
          create: {
            id: msg.id,
            senderId: msg.senderId,
            recipientId: msg.recipientId,
            startupId: startupId,
            content: msg.content,
            read: msg.read || false,
            createdAt: msg.createdAt ? new Date(msg.createdAt) : new Date()
          }
        });
        console.log(`  ✓ Migrated message ${msg.id}`);
      }
    } catch (err) {
      console.error('Error migrating messages:', err);
    }
  }

  console.log('🎉 Migration completed successfully!');
  await prisma.$disconnect();
}

migrate().catch(err => {
  console.error('Fatal migration error:', err);
  prisma.$disconnect();
  process.exit(1);
});
