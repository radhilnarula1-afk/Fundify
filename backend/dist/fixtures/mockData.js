"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MOCK_MESSAGES = exports.MOCK_MEMOS = exports.MOCK_ANALYSES = exports.MOCK_INVESTORS = exports.MOCK_STARTUPS = void 0;
exports.MOCK_STARTUPS = [
    {
        id: 'startup-abcd1',
        ownerId: 'abcd1@gmail.com',
        companyName: 'HyperScale AI',
        tagline: 'Autonomous GPU orchestration & bare-metal AI cluster scheduler',
        industry: 'Cloud Infrastructure / GenAI',
        description: 'HyperScale AI reduces LLM training & inference costs by 45% through intelligent multi-cloud GPU spot instance pooling and automated fault-tolerant checkpointing.',
        problem: 'GenAI companies waste millions on idle H100 GPU reservations while cloud providers charge 3x markups on spot availability.',
        solution: 'Non-intrusive container scheduler that dynamically migrates PyTorch training jobs to lower-cost spot GPUs across AWS, Azure, GCP, and decentralized data centers without downtime.',
        marketSize: '$80B Global GPU Cloud & Hyperscaler Market growing at 42% CAGR',
        businessModel: 'Usage-based SaaS per GPU compute hour ($0.12/hr margin) + enterprise private cluster management fee',
        revenue: 45000,
        monthlyGrowthRate: 22.5,
        traction: '$540k ARR, 18 active enterprise AI labs, 45% average customer cloud savings across 1.2M GPU compute hours.',
        fundingStage: 'SEED',
        amountRaising: 2000000,
        valuationCap: 12000000,
        geography: 'San Francisco, CA (US)',
        website: 'https://hyperscaleai.io',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200',
        teamMembers: [
            { name: 'Dr. Marcus Vance', role: 'CEO & Co-founder', bio: 'Former Principal Infrastructure Architect at Google Brain, PhD Stanford CS', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300', linkedinUrl: 'https://linkedin.com/in/marcus-vance-ai' },
            { name: 'Sophia Lin', role: 'CTO & Co-founder', bio: 'Former Lead Distributed Systems Engineer at HashiCorp, Kubernetes Maintainer', avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300', linkedinUrl: 'https://linkedin.com/in/sophia-lin-gpu' }
        ],
        pitchDeckUrl: 'https://res.cloudinary.com/fundify/raw/upload/v1/hyperscale_ai_seed_deck.pdf',
        pitchDeckTextContent: 'HyperScale AI Executive Pitch Deck: 1. Executive Summary ($540k ARR, 22.5% MoM growth). 2. Problem ($80B GPU Cloud Market Inefficiency). 3. Product (Spot GPU Orchestrator). 4. Unit Economics ($0.12/GPU hr margin). 5. Seed Raise ($2M at $12M cap).',
        demoVideoUrl: 'https://vimeo.com/hyperscale-gpu-demo',
        verificationStatus: 'VERIFIED',
        isPublished: true,
        readinessScore: 94,
        createdAt: new Date('2026-02-01').toISOString(),
        updatedAt: new Date('2026-07-21').toISOString()
    },
    {
        id: 'startup-1',
        ownerId: 'founder-1',
        companyName: 'AetherHealth AI',
        tagline: 'Autonomous clinical documentation & diagnostic copilot for ICU physicians',
        industry: 'Healthcare AI',
        description: 'AetherHealth eliminates 3.5 hours of daily charting for critical care physicians using real-time audio ambient intelligence fine-tuned on EHR records and clinical trial guidelines.',
        problem: 'Physicians spend 40% of their working hours typing clinical notes instead of treating patients, leading to physician burnout and $120B annual administrative waste in US hospitals.',
        solution: 'HIPAA-compliant ambient voice agent that listens during rounds, extracts ICD-10 codes, writes SOAP notes instantly, and cross-references patient lab trends against FDA drug interaction guidelines.',
        marketSize: '$48B Global Healthtech AI market growing at 34% CAGR',
        businessModel: 'SaaS per-physician license ($850/mo) + enterprise hospital system API integration tier ($50k base)',
        revenue: 42000,
        monthlyGrowthRate: 18.5,
        traction: 'Contracted with 3 hospital networks, 140 active daily physicians, $504k ARR with 100% net retention over 9 months.',
        fundingStage: 'SEED',
        amountRaising: 2500000,
        valuationCap: 12000000,
        geography: 'San Francisco, CA (US)',
        website: 'https://aetherhealth.ai',
        teamMembers: [
            { name: 'Dr. Elena Rostova', role: 'CEO & Co-founder', bio: 'Former Chief Resident at Johns Hopkins, MD/PhD in Medical Informatics' },
            { name: 'Marcus Chen', role: 'CTO & Co-founder', bio: 'Ex-Senior AI Engineer at DeepMind, 6 AI patents in NLP & speech recognition' }
        ],
        pitchDeckUrl: 'https://cloudinary.com/fundify/aetherhealth_deck.pdf',
        pitchDeckTextContent: 'Executive Pitch Deck covering Problem (ICU Burnout), Solution (Aether Ambient AI), TAM ($48B), Financials ($504k ARR, 82% Gross Margin), and Seed Raise ($2.5M for clinical trial deployment).',
        demoVideoUrl: 'https://vimeo.com/aetherhealth-icu-demo',
        verificationStatus: 'VERIFIED',
        isPublished: true,
        readinessScore: 92,
        createdAt: new Date('2026-01-15').toISOString(),
        updatedAt: new Date('2026-07-20').toISOString()
    },
    {
        id: 'startup-2',
        ownerId: 'founder-2',
        companyName: 'OrbitGrid Zero',
        tagline: 'Autonomous microgrid load-balancing platform using edge AI',
        industry: 'CleanTech / Energy',
        description: 'OrbitGrid optimizes renewable energy storage and grid-side arbitrage for commercial real estate and industrial microgrids.',
        problem: 'Industrial facilities waste up to 30% of solar & battery power during peak demand surges due to legacy static grid controllers.',
        solution: 'Edge micro-controller box with predictive AI models forecasting weather patterns, spot energy prices, and facility load 24 hours ahead.',
        marketSize: '$62B Microgrid & Energy Management Market',
        businessModel: 'Hardware lease + 20% shared energy savings performance fee',
        revenue: 18000,
        monthlyGrowthRate: 12.0,
        traction: 'Deployed across 12 manufacturing facilities in Texas and California, reduced client electricity bills by avg 24%.',
        fundingStage: 'PRE_SEED',
        amountRaising: 1200000,
        valuationCap: 6500000,
        geography: 'Austin, TX (US)',
        website: 'https://orbitgridzero.io',
        teamMembers: [
            { name: 'Siddharth Nair', role: 'CEO', bio: 'Former Power Systems Engineer at Tesla Energy' },
            { name: 'Jessica Vance', role: 'Head of Business Dev', bio: 'Ex-Schneider Electric Smart Grid Director' }
        ],
        pitchDeckUrl: 'https://cloudinary.com/fundify/orbitgrid_deck.pdf',
        demoVideoUrl: 'https://youtube.com/watch?v=orbitgrid-hardware-demo',
        verificationStatus: 'VERIFIED',
        isPublished: true,
        readinessScore: 84,
        createdAt: new Date('2026-03-01').toISOString(),
        updatedAt: new Date('2026-07-18').toISOString()
    }
];
exports.MOCK_INVESTORS = [
    {
        id: 'investor-1',
        userId: 'investor-user-1',
        firmName: 'Vanguard Cyber & Health Ventures',
        investorType: 'VC',
        bio: 'Early-stage venture capital firm investing $1M-$5M in high-conviction B2B AI, Healthcare, and Cybersecurity startups across North America.',
        website: 'https://vanguardvh.vc',
        linkedinUrl: 'https://linkedin.com/company/vanguard-vh',
        thesis: {
            industries: ['Healthcare AI', 'Cybersecurity', 'Enterprise B2B SaaS', 'Cloud Infrastructure / GenAI'],
            stages: ['PRE_SEED', 'SEED', 'SERIES_A'],
            geography: ['San Francisco, CA (US)', 'New York, NY (US)', 'Austin, TX (US)'],
            ticketSizeMin: 500000,
            ticketSizeMax: 3000000,
            maxValuationCap: 20000000,
            minRevenue: 10000,
            businessModels: ['SaaS', 'API usage-based'],
            riskAppetite: 'BALANCED'
        },
        pastInvestments: [
            { companyName: 'BioSynthetix', stage: 'Seed', year: 2024, description: 'AI drug discovery platform acquired by Novartis' },
            { companyName: 'VaultGuard', stage: 'Series A', year: 2025, description: 'Cloud identity security platform' }
        ],
        verificationStatus: 'VERIFIED',
        createdAt: new Date('2025-09-01').toISOString(),
        updatedAt: new Date('2026-07-15').toISOString()
    }
];
exports.MOCK_ANALYSES = {
    'startup-abcd1': {
        startupId: 'startup-abcd1',
        executiveSummary: 'HyperScale AI exhibits top-tier seed metrics ($540k ARR, 22.5% MoM growth, $2M raise at $12M cap). Defensible spot GPU container migration algorithm solving high-priority GenAI compute cost bottlenecks.',
        strengths: [
            'Top 1% Founder-Market Fit (Ex-Google Brain Infrastructure Architect + HashiCorp Lead)',
            'High-velocity traction ($540k ARR with 18 enterprise AI customers)',
            'Substantial cost savings (Avg 45% GPU cost reduction verified across 1.2M compute hours)',
            'Scalable usage-based unit economics ($0.12/GPU hr gross margin)'
        ],
        weaknesses: [
            'Potential hyperscaler API rate limiting or spot availability fluctuations during peak regional spikes'
        ],
        risks: [
            {
                category: 'MARKET',
                title: 'NVIDIA Hardware Pricing Drops',
                severity: 'MEDIUM',
                description: 'New GPU supply easing could reduce urgency for spot optimization.',
                mitigationSuggestion: 'Expand multi-cloud spot pooling to proprietary ASICs and TPU clusters.'
            }
        ],
        readinessScore: 94,
        categoryScores: [
            { category: 'Team & Founder Fit', score: 99, feedback: 'Elite Google Brain + HashiCorp distributed systems background.' },
            { category: 'Traction & Unit Economics', score: 96, feedback: '$540k ARR growing 22.5% MoM.' },
            { category: 'Pitch Deck & Materials', score: 92, feedback: 'Comprehensive PDF deck and spot orchestrator demo attached.' }
        ],
        competitors: [
            { name: 'Run:ai (IBM)', threatLevel: 'HIGH', keyDifferentiation: 'HyperScale AI operates multi-cloud spot pooling vs on-prem kubernetes cluster management.' },
            { name: 'Anyscale (Ray)', threatLevel: 'MEDIUM', keyDifferentiation: 'HyperScale AI provides zero-code container migration vs Ray framework rewrites.' }
        ],
        jobMarketSignal: {
            hiringDemandScore: 96,
            talentAvailability: 'High demand for Distributed Systems & GPU Kernel Engineers.',
            marketTrendSummary: 'GenAI infrastructure spending growing at 42% CAGR with massive demand for cost optimization software.'
        },
        parameterRatings: [
            { parameter: 'Technical Moat & Proprietary IP', score: 97, verdict: 'World-Class (Sub-second GPU container checkpointing IP)' },
            { parameter: 'Market Size & Growth Velocity', score: 95, verdict: 'Surging ($80B TAM growing at 42% CAGR)' },
            { parameter: 'Revenue Velocity & Unit Economics', score: 94, verdict: 'Strong ($540k ARR with $0.12/GPU hr margin)' },
            { parameter: 'Founder-Market Fit', score: 99, verdict: 'Top 1% (Ex-Google Brain + HashiCorp)' }
        ],
        improvementSuggestions: ['Include enterprise SLA guarantee terms in data room'],
        missingElements: [],
        deckSignalScore: 92,
        demoVideoSignalScore: 90,
        generatedAt: new Date('2026-07-21').toISOString(),
        modelVersion: 'fundify-ai'
    }
};
exports.MOCK_MEMOS = {};
exports.MOCK_MESSAGES = [
    {
        id: 'msg-1',
        senderId: 'investor-user-1',
        recipientId: 'founder-1',
        startupId: 'startup-1',
        content: 'Hi Dr. Rostova, loved the AetherHealth AI profile and pitch deck on Fundify. We invest heavily in Healthtech AI out of Vanguard. Would love to schedule a 30-min intro call next week!',
        read: true,
        createdAt: new Date('2026-07-21T08:30:00Z').toISOString()
    },
    {
        id: 'msg-2',
        senderId: 'founder-1',
        recipientId: 'investor-user-1',
        startupId: 'startup-1',
        content: 'Thanks Alexandre! We would be thrilled to connect. Does Tuesday at 10 AM PST work for your team?',
        read: true,
        createdAt: new Date('2026-07-21T09:15:00Z').toISOString()
    },
    {
        id: 'msg-3',
        senderId: 'investor-user-1',
        recipientId: 'founder-1',
        startupId: 'startup-1',
        content: 'Tuesday at 10 AM PST works perfectly! Calendar invite sent. Looking forward to reviewing the AetherHealth clinical trial data room with our healthcare partner.',
        read: true,
        createdAt: new Date('2026-07-21T09:42:00Z').toISOString()
    }
];
