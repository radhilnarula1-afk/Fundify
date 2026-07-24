"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartupService = void 0;
const prisma_js_1 = require("../prisma.js");
const aiService_js_1 = require("./aiService.js");
class StartupService {
    static async getAll(filters) {
        // If a search query is provided, perform a true vector semantic search using pgvector!
        if (filters?.search && filters.search.trim().length > 0) {
            try {
                console.log(`Performing vector semantic search for query: "${filters.search}"`);
                const searchVector = await aiService_js_1.AIService.getEmbedding(filters.search);
                const vectorStr = `[${searchVector.join(',')}]`;
                // Build filtering clauses dynamically with secure parameterized Prisma.sql fragments
                const { Prisma } = await import('@prisma/client');
                const conditions = [];
                if (filters.ownerId) {
                    conditions.push(Prisma.sql `"ownerId" = ${filters.ownerId}`);
                }
                if (filters.publishedOnly !== false) {
                    conditions.push(Prisma.sql `"isPublished" = true`);
                }
                if (filters.stage) {
                    conditions.push(Prisma.sql `"fundingStage"::text = ${filters.stage}`);
                }
                if (filters.maxValuation) {
                    conditions.push(Prisma.sql `"valuationCap" <= ${Number(filters.maxValuation)}`);
                }
                if (filters.minRevenue) {
                    conditions.push(Prisma.sql `"revenue" >= ${Number(filters.minRevenue)}`);
                }
                const whereClause = conditions.length > 0
                    ? Prisma.sql `WHERE ${Prisma.join(conditions, ' AND ')}`
                    : Prisma.empty;
                const rawStartups = await prisma_js_1.prisma.$queryRaw `
          SELECT 
            "id", "ownerId", "companyName", "tagline", "industry", "description", 
            "problem", "solution", "marketSize", "businessModel", "revenue", 
            "monthlyGrowthRate", "traction", "fundingStage"::text, "amountRaising", 
            "valuationCap", "geography", "website", "logoUrl", "teamMembers", 
            "pitchDeckUrl", "pitchDeckTextContent", "demoVideoUrl", "documentUrls", 
            "verificationStatus"::text, "isPublished", "readinessScore", 
            "createdAt", "updatedAt" 
          FROM "Startup" 
          ${whereClause}
          ORDER BY "embedding" <=> CAST(${vectorStr} AS vector)
          LIMIT 15
        `;
                return rawStartups.map(s => this.mapToSharedType(s));
            }
            catch (err) {
                console.error('Vector semantic search failed, falling back to database text filters:', err);
            }
        }
        // Fallback standard query filtering
        const where = {};
        if (filters?.ownerId) {
            where.ownerId = filters.ownerId;
        }
        if (filters?.publishedOnly !== false) {
            where.isPublished = true;
        }
        if (filters?.stage) {
            where.fundingStage = filters.stage;
        }
        if (filters?.industry) {
            where.industry = {
                contains: filters.industry,
                mode: 'insensitive'
            };
        }
        if (filters?.maxValuation) {
            where.valuationCap = {
                lte: filters.maxValuation
            };
        }
        if (filters?.minRevenue) {
            where.revenue = {
                gte: filters.minRevenue
            };
        }
        if (filters?.search) {
            where.OR = [
                { companyName: { contains: filters.search, mode: 'insensitive' } },
                { tagline: { contains: filters.search, mode: 'insensitive' } },
                { description: { contains: filters.search, mode: 'insensitive' } },
                { problem: { contains: filters.search, mode: 'insensitive' } },
                { solution: { contains: filters.search, mode: 'insensitive' } },
                { industry: { contains: filters.search, mode: 'insensitive' } }
            ];
        }
        const startups = await prisma_js_1.prisma.startup.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });
        return startups.map(s => this.mapToSharedType(s));
    }
    static async getById(id) {
        const startup = await prisma_js_1.prisma.startup.findUnique({
            where: { id }
        });
        return startup ? this.mapToSharedType(startup) : null;
    }
    static async getByOwnerId(ownerId) {
        const startup = await prisma_js_1.prisma.startup.findFirst({
            where: { ownerId }
        });
        return startup ? this.mapToSharedType(startup) : null;
    }
    static async create(ownerId, input) {
        // Ensure owner User exists in DB first to satisfy foreign key constraint
        await prisma_js_1.prisma.user.upsert({
            where: { id: ownerId },
            update: {},
            create: {
                id: ownerId,
                email: ownerId,
                name: ownerId.split('@')[0] || 'Founder'
            }
        });
        let readinessScore = 50;
        if (input.problem && input.problem.length > 50)
            readinessScore += 10;
        if (input.solution && input.solution.length > 50)
            readinessScore += 10;
        if (input.revenue > 0)
            readinessScore += 10;
        if (input.pitchDeckUrl || input.pitchDeckTextContent)
            readinessScore += 10;
        if (input.demoVideoUrl)
            readinessScore += 10;
        const created = await prisma_js_1.prisma.startup.create({
            data: {
                companyName: input.companyName,
                tagline: input.tagline,
                industry: input.industry,
                description: input.description,
                problem: input.problem,
                solution: input.solution,
                marketSize: input.marketSize,
                businessModel: input.businessModel,
                revenue: input.revenue,
                monthlyGrowthRate: input.monthlyGrowthRate || null,
                traction: input.traction,
                fundingStage: input.fundingStage,
                amountRaising: input.amountRaising,
                valuationCap: input.valuationCap,
                geography: input.geography,
                website: input.website || null,
                logoUrl: input.logoUrl || null,
                teamMembers: input.teamMembers ? input.teamMembers : [],
                pitchDeckUrl: input.pitchDeckUrl || null,
                pitchDeckTextContent: input.pitchDeckTextContent || null,
                demoVideoUrl: input.demoVideoUrl || null,
                documentUrls: input.documentUrls || [],
                verificationStatus: 'VERIFIED',
                isPublished: true,
                readinessScore: Math.min(readinessScore, 98),
                owner: { connect: { id: ownerId } }
            }
        });
        // Generate and save vector embedding in Supabase database
        try {
            const textToEmbed = `${input.companyName} ${input.tagline} ${input.description} ${input.problem} ${input.solution} ${input.industry}`;
            const embedding = await aiService_js_1.AIService.getEmbedding(textToEmbed);
            const vectorStr = `[${embedding.join(',')}]`;
            await prisma_js_1.prisma.$executeRawUnsafe(`UPDATE "Startup" SET "embedding" = CAST($1 AS vector) WHERE "id" = $2`, vectorStr, created.id);
            console.log(`Generated and saved vector embedding for ${input.companyName}`);
        }
        catch (err) {
            console.error('Failed to generate embedding during startup creation:', err);
        }
        return this.mapToSharedType(created);
    }
    static async update(id, input) {
        const existing = await prisma_js_1.prisma.startup.findUnique({
            where: { id }
        });
        if (!existing)
            return null;
        // Recalculate readiness score dynamically
        let score = 50;
        const problem = input.problem || existing.problem;
        const solution = input.solution || existing.solution;
        const revenue = input.revenue !== undefined ? input.revenue : existing.revenue;
        const hasDeck = input.pitchDeckUrl || input.pitchDeckTextContent || existing.pitchDeckUrl || existing.pitchDeckTextContent;
        const hasVideo = input.demoVideoUrl || existing.demoVideoUrl;
        if (problem && problem.length > 50)
            score += 10;
        if (solution && solution.length > 50)
            score += 10;
        if (revenue > 0)
            score += 10;
        if (hasDeck)
            score += 10;
        if (hasVideo)
            score += 10;
        const updated = await prisma_js_1.prisma.startup.update({
            where: { id },
            data: {
                companyName: input.companyName,
                tagline: input.tagline,
                industry: input.industry,
                description: input.description,
                problem: input.problem,
                solution: input.solution,
                marketSize: input.marketSize,
                businessModel: input.businessModel,
                revenue: input.revenue,
                monthlyGrowthRate: input.monthlyGrowthRate || null,
                traction: input.traction,
                fundingStage: input.fundingStage ? input.fundingStage : undefined,
                amountRaising: input.amountRaising,
                valuationCap: input.valuationCap,
                geography: input.geography,
                website: input.website,
                logoUrl: input.logoUrl,
                teamMembers: input.teamMembers ? input.teamMembers : undefined,
                pitchDeckUrl: input.pitchDeckUrl,
                pitchDeckTextContent: input.pitchDeckTextContent,
                demoVideoUrl: input.demoVideoUrl,
                documentUrls: input.documentUrls,
                readinessScore: Math.min(score, 98)
            }
        });
        // Update vector embedding in Supabase database
        try {
            const textToEmbed = `${updated.companyName} ${updated.tagline} ${updated.description} ${updated.problem} ${updated.solution} ${updated.industry}`;
            const embedding = await aiService_js_1.AIService.getEmbedding(textToEmbed);
            const vectorStr = `[${embedding.join(',')}]`;
            await prisma_js_1.prisma.$executeRawUnsafe(`UPDATE "Startup" SET "embedding" = CAST($1 AS vector) WHERE "id" = $2`, vectorStr, updated.id);
            console.log(`Updated vector embedding for ${updated.companyName}`);
        }
        catch (err) {
            console.error('Failed to update embedding during startup update:', err);
        }
        return this.mapToSharedType(updated);
    }
    static async setPublished(id, isPublished) {
        const updated = await prisma_js_1.prisma.startup.update({
            where: { id },
            data: { isPublished }
        });
        return this.mapToSharedType(updated);
    }
    static mapToSharedType(dbRow) {
        return {
            id: dbRow.id,
            ownerId: dbRow.ownerId,
            companyName: dbRow.companyName,
            tagline: dbRow.tagline,
            industry: dbRow.industry,
            description: dbRow.description,
            problem: dbRow.problem,
            solution: dbRow.solution,
            marketSize: dbRow.marketSize,
            businessModel: dbRow.businessModel,
            revenue: dbRow.revenue,
            monthlyGrowthRate: dbRow.monthlyGrowthRate || undefined,
            traction: dbRow.traction,
            fundingStage: dbRow.fundingStage,
            amountRaising: dbRow.amountRaising,
            valuationCap: dbRow.valuationCap,
            geography: dbRow.geography,
            website: dbRow.website || undefined,
            logoUrl: dbRow.logoUrl || undefined,
            teamMembers: dbRow.teamMembers ? dbRow.teamMembers : [],
            pitchDeckUrl: dbRow.pitchDeckUrl || undefined,
            pitchDeckTextContent: dbRow.pitchDeckTextContent || undefined,
            demoVideoUrl: dbRow.demoVideoUrl || undefined,
            documentUrls: dbRow.documentUrls || [],
            verificationStatus: dbRow.verificationStatus,
            isPublished: dbRow.isPublished,
            readinessScore: dbRow.readinessScore || undefined,
            createdAt: dbRow.createdAt.toISOString(),
            updatedAt: dbRow.updatedAt.toISOString()
        };
    }
}
exports.StartupService = StartupService;
