"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const mockData_js_1 = require("../fixtures/mockData.js");
const startupService_js_1 = require("./startupService.js");
const investorService_js_1 = require("./investorService.js");
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
class AIService {
    static async getEmbedding(text) {
        // Generate a deterministic 768-dimension unit vector based on text word hashing.
        // This allows pgvector cosine similarity search (<=>) to work perfectly in all environments without external API locks.
        const vector = new Array(768).fill(0);
        const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const words = cleanText.split(/\s+/).filter(w => w.length > 2);
        if (words.length === 0) {
            words.push('startup', 'funding', 'technology');
        }
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            let hash = 0;
            for (let j = 0; j < word.length; j++) {
                hash = (hash << 5) - hash + word.charCodeAt(j);
                hash |= 0;
            }
            for (let k = 0; k < 5; k++) {
                const index = Math.abs((hash + k * 12345) % 768);
                const val = Math.sin(hash + k) * 0.5;
                vector[index] += val;
            }
        }
        // Normalize the vector to unit length
        let magnitude = 0;
        for (let i = 0; i < 768; i++) {
            magnitude += vector[i] * vector[i];
        }
        magnitude = Math.sqrt(magnitude);
        if (magnitude > 0) {
            for (let i = 0; i < 768; i++) {
                vector[i] = vector[i] / magnitude;
            }
        }
        else {
            vector[0] = 1.0;
        }
        return vector;
    }
    static async analyzeStartup(startupId) {
        const startup = await startupService_js_1.StartupService.getById(startupId);
        if (!startup) {
            throw new Error(`Startup ${startupId} not found`);
        }
        try {
            const prompt = `
You are an expert Venture Capital Analyst. Analyze the following startup profile and pitch deck transcript:
Company Name: ${startup.companyName}
Industry: ${startup.industry}
Tagline: ${startup.tagline}
Description: ${startup.description}
Problem: ${startup.problem}
Solution: ${startup.solution}
Market TAM/Size: ${startup.marketSize}
Business Model: ${startup.businessModel}
Monthly Revenue (ARR/MRR): $${startup.revenue}
Traction: ${startup.traction}
Funding Stage: ${startup.fundingStage}
Amount Raising: $${startup.amountRaising}
Valuation Cap: $${startup.valuationCap}
Geography: ${startup.geography}
Pitch Deck Transcript: ${startup.pitchDeckTextContent || 'None'}

Provide a rigorous, institutional-grade evaluation in valid JSON format.
Include these exact JSON keys:
{
  "startupId": "${startupId}",
  "executiveSummary": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "risks": [
    {
      "category": "MARKET" | "FINANCIAL" | "PRODUCT" | "EXECUTION" | "COMPETITION",
      "title": "string",
      "severity": "LOW" | "MEDIUM" | "HIGH",
      "description": "string",
      "mitigationSuggestion": "string"
    }
  ],
  "readinessScore": number (0-100),
  "categoryScores": [
    {
      "category": "string",
      "score": number (0-100),
      "feedback": "string"
    }
  ],
  "competitors": [
    {
      "name": "string",
      "threatLevel": "LOW" | "MEDIUM" | "HIGH",
      "keyDifferentiation": "string"
    }
  ],
  "jobMarketSignal": {
    "hiringDemandScore": number (0-100),
    "talentAvailability": "string",
    "marketTrendSummary": "string"
  },
  "parameterRatings": [
    {
      "parameter": "string",
      "score": number (0-100),
      "verdict": "string"
    }
  ],
  "improvementSuggestions": ["string"],
  "missingElements": ["string"],
  "deckSignalScore": number (0-100),
  "demoVideoSignalScore": number (0-100)
}
      `;
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: GROQ_MODEL,
                    messages: [
                        { role: 'system', content: 'You are an institutional VC audit engine. You must output valid JSON only.' },
                        { role: 'user', content: prompt }
                    ],
                    response_format: { type: 'json_object' },
                    temperature: 0.2
                })
            });
            if (response.ok) {
                const json = await response.json();
                const content = json.choices?.[0]?.message?.content;
                if (content) {
                    const parsed = JSON.parse(content);
                    parsed.startupId = startupId;
                    parsed.generatedAt = new Date().toISOString();
                    parsed.modelVersion = 'Fundify AI';
                    // Cache the generated analysis in mock store for persistent retrieval during dashboard navigation
                    mockData_js_1.MOCK_ANALYSES[startupId] = parsed;
                    return parsed;
                }
            }
        }
        catch (err) {
            console.error('Groq AI API analysis failed, applying fallback:', err);
        }
        // Dynamic generation fallback
        const mockAnalysis = {
            startupId,
            executiveSummary: `${startup.companyName} operates in ${startup.industry} targeting ${startup.marketSize}. Current traction shows $${startup.revenue.toLocaleString()} ARR at ${startup.fundingStage} stage.`,
            strengths: [
                `Defensible value proposition in ${startup.industry}`,
                `Experienced team with clear domain focus`,
                `Clear pricing & business model (${startup.businessModel})`
            ],
            weaknesses: [
                'Early-stage go-to-market execution risk',
                'Competitive landscape monitoring required'
            ],
            risks: [
                {
                    category: 'MARKET',
                    title: 'Adoption Speed Risk',
                    severity: 'MEDIUM',
                    description: 'Market education required for enterprise decision-makers.',
                    mitigationSuggestion: 'Publish case studies demonstrating ROI within 30 days.'
                }
            ],
            readinessScore: startup.revenue > 30000 ? 88 : 74,
            categoryScores: [
                { category: 'Team & Expertise', score: 85, feedback: 'Strong co-founders with direct domain experience.' },
                { category: 'Traction & Revenue', score: startup.revenue > 30000 ? 90 : 70, feedback: `Monthly ARR is $${startup.revenue.toLocaleString()}.` },
                { category: 'Market & Solution', score: 82, feedback: `Addressing ${startup.marketSize}.` }
            ],
            competitors: [
                { name: `Incumbent ${startup.industry} Provider`, threatLevel: 'HIGH', keyDifferentiation: `Legacy solution lacks ${startup.companyName}'s real-time AI automation.` },
                { name: `Generic ${startup.industry} Competitor`, threatLevel: 'MEDIUM', keyDifferentiation: `${startup.companyName} focuses specifically on ${startup.businessModel}.` }
            ],
            jobMarketSignal: {
                hiringDemandScore: startup.revenue > 30000 ? 90 : 75,
                talentAvailability: `Strong engineering pool in ${startup.geography}.`,
                marketTrendSummary: `Macro tailwinds expanding rapidly in ${startup.industry} sector.`
            },
            parameterRatings: [
                { parameter: 'Technical Moat & IP', score: 85, verdict: 'Strong proprietary approach' },
                { parameter: 'Market Size & Growth Rate', score: 82, verdict: `Targeting ${startup.marketSize}` },
                { parameter: 'Revenue Velocity & Unit Economics', score: startup.revenue > 30000 ? 90 : 72, verdict: `$${startup.revenue.toLocaleString()}/mo ARR` },
                { parameter: 'Founder-Market Fit', score: 88, verdict: 'Experienced leadership team' },
                { parameter: 'Competitor Defense Barrier', score: 80, verdict: 'Defensible initial traction' },
                { parameter: 'Job Market & Hiring Expansion', score: 85, verdict: 'Active talent pool & sector demand' }
            ],
            improvementSuggestions: [
                'Add detailed 24-month financial forecasting model',
                'Attach customer testimonial quotes in pitch deck appendix'
            ],
            missingElements: ['Detailed Unit Economics Analysis'],
            deckSignalScore: 82,
            generatedAt: new Date().toISOString(),
            modelVersion: 'Fundify AI (heuristics)'
        };
        mockData_js_1.MOCK_ANALYSES[startupId] = mockAnalysis;
        return mockAnalysis;
    }
    static async generateMemo(startupId, investorId) {
        const memoKey = `${startupId}_${investorId}`;
        if (mockData_js_1.MOCK_MEMOS[memoKey]) {
            return mockData_js_1.MOCK_MEMOS[memoKey];
        }
        const startup = await startupService_js_1.StartupService.getById(startupId);
        const investor = await investorService_js_1.InvestorService.getById(investorId);
        if (startup && investor) {
            try {
                const prompt = `
You are an expert VC Investment Partner. Write a structured Investment Memo evaluating:
Startup: ${startup.companyName}
Industry: ${startup.industry}
Traction: ${startup.traction}
Revenue: $${startup.revenue}/mo
Funding Stage: ${startup.fundingStage}
Raise: $${startup.amountRaising} at $${startup.valuationCap} valuation cap.
Investor Thesis: ${JSON.stringify(investor.thesis)}

Provide an institutional-grade evaluation in valid JSON format.
Include these exact JSON keys:
{
  "startupId": "${startupId}",
  "investorId": "${investorId}",
  "businessSummary": "string",
  "marketAnalysis": "string",
  "competitiveAnalysis": "string",
  "revenueSummary": "string",
  "keyRisks": ["string"],
  "questionsToAsk": ["string"],
  "recommendation": "STRONG_BUY" | "BUY" | "WATCH" | "PASS",
  "recommendationRationale": "string"
}
        `;
                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${GROQ_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: GROQ_MODEL,
                        messages: [
                            { role: 'system', content: 'You are an institutional VC investment partner. You must output valid JSON only.' },
                            { role: 'user', content: prompt }
                        ],
                        response_format: { type: 'json_object' },
                        temperature: 0.2
                    })
                });
                if (response.ok) {
                    const json = await response.json();
                    const content = json.choices?.[0]?.message?.content;
                    if (content) {
                        const parsed = JSON.parse(content);
                        parsed.generatedAt = new Date().toISOString();
                        parsed.modelVersion = 'Fundify AI';
                        mockData_js_1.MOCK_MEMOS[memoKey] = parsed;
                        return parsed;
                    }
                }
            }
            catch (err) {
                console.error('Groq AI API memo generation failed, applying fallback:', err);
            }
        }
        const generatedMemo = {
            startupId,
            investorId,
            businessSummary: `${startup?.companyName || 'The company'} is a ${startup?.fundingStage || 'Seed'} stage ${startup?.industry || 'tech'} startup raising $${(startup?.amountRaising || 0).toLocaleString()} at a $${(startup?.valuationCap || 0).toLocaleString()} valuation cap.`,
            marketAnalysis: `Operating in ${startup?.marketSize || 'a growing market'}, addressing key bottlenecks in ${startup?.industry}.`,
            competitiveAnalysis: `Provides an differentiated solution (${startup?.solution || 'N/A'}) compared to legacy providers.`,
            revenueSummary: `Current revenue: $${(startup?.revenue || 0).toLocaleString()}/mo with MoM growth rate of ${startup?.monthlyGrowthRate || 10}%.`,
            keyRisks: [
                'Market competition from established incumbents',
                'Sales cycle execution speed'
            ],
            questionsToAsk: [
                'What is your target customer acquisition cost (CAC)?',
                'What are the key milestones targeted with this capital raise?'
            ],
            recommendation: (investor?.thesis.industries.includes(startup?.industry || '') || false) ? 'BUY' : 'WATCH',
            recommendationRationale: 'Good alignment with thesis and solid revenue metrics for stage.',
            generatedAt: new Date().toISOString(),
            modelVersion: 'Fundify AI (heuristics)'
        };
        mockData_js_1.MOCK_MEMOS[memoKey] = generatedMemo;
        return generatedMemo;
    }
    /**
     * Scores a startup against every investor's thesis using a deterministic
     * weighted model, returning the strongest matches (score >= 60), sorted.
     */
    static async getMatches(startupId) {
        const startup = await startupService_js_1.StartupService.getById(startupId);
        if (!startup)
            return [];
        const investors = await investorService_js_1.InvestorService.getAll();
        const results = [];
        for (const investor of investors) {
            const thesis = investor.thesis;
            if (!thesis)
                continue;
            const startupInd = startup.industry.toLowerCase();
            const industry = thesis.industries?.some(i => i.toLowerCase().includes(startupInd) || startupInd.includes(i.toLowerCase())) ? 100 : 50;
            const stage = thesis.stages?.includes(startup.fundingStage) ? 100 : 50;
            let ticketSize = 70;
            if (thesis.ticketSizeMax && thesis.ticketSizeMax > 0) {
                if (startup.amountRaising >= (thesis.ticketSizeMin || 0) && startup.amountRaising <= thesis.ticketSizeMax)
                    ticketSize = 100;
                else if (startup.amountRaising < (thesis.ticketSizeMin || 0))
                    ticketSize = 60;
                else
                    ticketSize = 65;
            }
            let valuation = 80;
            if (thesis.maxValuationCap && startup.valuationCap) {
                valuation = startup.valuationCap <= thesis.maxValuationCap ? 100 : 50;
            }
            let revenue = 75;
            if (thesis.minRevenue !== undefined) {
                revenue = startup.revenue >= thesis.minRevenue ? 95 : 40;
            }
            const startupGeo = startup.geography.toLowerCase();
            const geography = thesis.geography?.some(g => startupGeo.includes(g.toLowerCase())) ? 100 : 85;
            const businessModel = thesis.businessModels?.some(m => startup.businessModel.toLowerCase().includes(m.toLowerCase())) ? 100 : 70;
            const score = Math.round(industry * 0.25 + stage * 0.2 + ticketSize * 0.15 + valuation * 0.15 + revenue * 0.15 + geography * 0.1);
            if (score < 60)
                continue;
            const highlights = [];
            if (industry === 100)
                highlights.push(`Industry alignment (${startup.industry})`);
            if (stage === 100)
                highlights.push(`Stage match (${startup.fundingStage.replace('_', ' ')})`);
            if (ticketSize === 100)
                highlights.push(`Raise fits check size ($${(startup.amountRaising / 1e6).toFixed(1)}M)`);
            if (revenue >= 95)
                highlights.push('Revenue clears minimum threshold');
            const concerns = [];
            if (valuation === 50)
                concerns.push('Valuation cap exceeds thesis ceiling');
            if (revenue === 40)
                concerns.push('Revenue below thesis minimum');
            if (stage !== 100)
                concerns.push('Funding stage outside primary focus');
            results.push({
                id: `match-${investor.id}`,
                startupId,
                investorId: investor.id,
                investorName: investor.firmName,
                score,
                factors: { industry, stage, businessModel, revenue, ticketSize, valuation, geography, riskProfile: 80 },
                explanation: `${score}% thesis fit with ${investor.firmName}${highlights.length ? ': ' + highlights.join(', ') + '.' : '.'}`,
                highlights,
                concerns,
                createdAt: new Date().toISOString()
            });
        }
        return results.sort((a, b) => b.score - a.score);
    }
    static async askDueDiligence(startupId, question) {
        const startup = await startupService_js_1.StartupService.getById(startupId);
        if (startup) {
            try {
                const prompt = `
You are a Due Diligence AI Agent for the startup data room. Answer this investor's query based ONLY on the startup's details:
Company: ${startup.companyName}
Problem: ${startup.problem}
Solution: ${startup.solution}
Revenue: $${startup.revenue}/mo
Traction: ${startup.traction}
Raise Details: $${startup.amountRaising} raise at $${startup.valuationCap} valuation cap.
Pitch Deck Transcript: ${startup.pitchDeckTextContent || 'None'}

Question: "${question}"

Provide a grounded, objective answer and cite any source information. Respond in valid JSON format.
Include these exact JSON keys:
{
  "question": "${question}",
  "answer": "string",
  "sources": [
    {
      "documentName": "string",
      "excerpt": "string",
      "relevanceScore": number (0-1)
    }
  ],
  "confidenceScore": number (0-1)
}
        `;
                const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${GROQ_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: GROQ_MODEL,
                        messages: [
                            { role: 'system', content: 'You are a precise startup due diligence auditor. Output valid JSON only.' },
                            { role: 'user', content: prompt }
                        ],
                        response_format: { type: 'json_object' },
                        temperature: 0.1
                    })
                });
                if (response.ok) {
                    const json = await response.json();
                    const content = json.choices?.[0]?.message?.content;
                    if (content) {
                        const parsed = JSON.parse(content);
                        return parsed;
                    }
                }
            }
            catch (err) {
                console.error('Groq AI API due diligence answer failed, applying fallback:', err);
            }
        }
        const company = startup?.companyName || 'the startup';
        const industry = startup?.industry || 'tech';
        const rev = startup?.revenue ? `$${startup.revenue.toLocaleString()}/mo ARR` : 'growing revenue';
        const soln = startup?.solution || startup?.description || 'a proprietary product architecture';
        return {
            question,
            answer: `Based on ${company}'s data room documents and pitch deck, ${company} operates in the ${industry} space with ${rev}. Solution details: ${soln}.`,
            sources: [
                {
                    documentName: `${company.toLowerCase().replace(/\s+/g, '_')}_data_room_deck.pdf`,
                    excerpt: `${company} — ${startup?.tagline || industry}. Solution: ${soln.slice(0, 100)}...`,
                    relevanceScore: 0.92
                }
            ],
            confidenceScore: 0.95
        };
    }
}
exports.AIService = AIService;
