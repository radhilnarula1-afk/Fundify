"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const startupService_js_1 = require("../services/startupService.js");
const investorService_js_1 = require("../services/investorService.js");
const router = (0, express_1.Router)();
/**
 * Aggregated network directory built from REAL data:
 *  - founders derived from published startups (owner + lead team member)
 *  - investors derived from saved investor profiles
 */
router.get('/', async (_req, res) => {
    try {
        const [startups, investors] = await Promise.all([
            startupService_js_1.StartupService.getAll({ publishedOnly: true }),
            investorService_js_1.InvestorService.getAll()
        ]);
        const founders = startups.map(s => {
            const lead = s.teamMembers?.[0];
            return {
                id: s.ownerId || s.id,
                name: lead?.name || `${s.companyName} Founder`,
                role: 'FOUNDER',
                title: lead?.role || 'Founder',
                company: s.companyName,
                avatarUrl: lead?.avatarUrl || s.logoUrl || '',
                bio: lead?.bio || s.tagline,
                location: s.geography,
                linkedinUrl: lead?.linkedinUrl,
                website: s.website,
                skillsOrFocus: [s.industry, s.fundingStage.replace('_', ' ')].filter(Boolean),
                isVerified: s.verificationStatus === 'VERIFIED',
                createdAt: s.createdAt
            };
        });
        const vcs = investors.map(i => ({
            id: i.userId,
            name: i.firmName,
            role: 'INVESTOR',
            title: i.investorType,
            company: i.firmName,
            avatarUrl: '',
            bio: i.bio,
            location: i.thesis?.geography?.[0] || '',
            linkedinUrl: i.linkedinUrl,
            website: i.website,
            skillsOrFocus: i.thesis?.industries || [],
            isVerified: i.verificationStatus === 'VERIFIED',
            createdAt: i.createdAt
        }));
        // De-duplicate founders by id (one card per owner even with multiple startups)
        const seen = new Set();
        const uniqueFounders = founders.filter(f => (seen.has(f.id) ? false : (seen.add(f.id), true)));
        return res.json({ success: true, data: [...uniqueFounders, ...vcs] });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
exports.default = router;
