export interface CategoryScore {
    category: string;
    score: number;
    feedback: string;
}
export interface CompetitorAnalysis {
    name: string;
    threatLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    keyDifferentiation: string;
}
export interface JobMarketSignal {
    hiringDemandScore: number;
    talentAvailability: string;
    marketTrendSummary: string;
}
export interface ParameterRating {
    parameter: string;
    score: number;
    verdict: string;
}
export interface StartupRisk {
    category: 'MARKET' | 'FINANCIAL' | 'PRODUCT' | 'EXECUTION' | 'COMPETITION';
    title: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    description: string;
    mitigationSuggestion: string;
}
export interface StartupAnalysis {
    id?: string;
    startupId: string;
    readinessScore: number;
    executiveSummary: string;
    categoryScores: CategoryScore[];
    strengths: string[];
    weaknesses: string[];
    risks?: StartupRisk[];
    improvementSuggestions: string[];
    competitors: CompetitorAnalysis[];
    jobMarketSignal: JobMarketSignal;
    parameterRatings: ParameterRating[];
    missingElements?: string[];
    deckSignalScore?: number;
    demoVideoSignalScore?: number;
    modelVersion: string;
    generatedAt?: string;
    createdAt?: string;
}
export interface InvestmentMemo {
    startupId: string;
    investorId: string;
    businessSummary: string;
    marketAnalysis: string;
    competitiveAnalysis: string;
    revenueSummary: string;
    keyRisks: string[];
    questionsToAsk: string[];
    recommendation: 'STRONG_BUY' | 'BUY' | 'WATCH' | 'PASS';
    recommendationRationale: string;
    generatedAt: string;
    modelVersion: string;
}
export interface DueDiligenceSource {
    documentName: string;
    excerpt: string;
    relevanceScore: number;
}
export interface DueDiligenceAnswer {
    question: string;
    answer: string;
    sources: DueDiligenceSource[];
    confidenceScore: number;
}
