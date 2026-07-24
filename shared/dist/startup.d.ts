export type FundingStage = 'PRE_SEED' | 'SEED' | 'SERIES_A' | 'SERIES_B' | 'GROWTH';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export interface TeamMember {
    name: string;
    role: string;
    bio: string;
    avatarUrl?: string;
    linkedinUrl?: string;
}
export interface StartupProfile {
    id: string;
    ownerId?: string;
    companyName: string;
    tagline: string;
    industry: string;
    description: string;
    problem: string;
    solution: string;
    marketSize: string;
    businessModel: string;
    revenue: number;
    monthlyGrowthRate: number;
    traction: string;
    fundingStage: FundingStage;
    amountRaising: number;
    valuationCap: number;
    geography: string;
    website?: string;
    logoUrl?: string;
    pitchDeckUrl?: string;
    pitchDeckTextContent?: string;
    demoVideoUrl?: string;
    documentUrls?: string[];
    verificationStatus?: VerificationStatus;
    teamMembers: TeamMember[];
    readinessScore?: number;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface CreateStartupInput {
    companyName: string;
    tagline: string;
    industry: string;
    description: string;
    problem: string;
    solution: string;
    marketSize: string;
    businessModel: string;
    revenue: number;
    monthlyGrowthRate?: number;
    traction: string;
    fundingStage: FundingStage;
    amountRaising: number;
    valuationCap: number;
    geography: string;
    website?: string;
    logoUrl?: string;
    pitchDeckUrl?: string;
    pitchDeckTextContent?: string;
    demoVideoUrl?: string;
    documentUrls?: string[];
    teamMembers?: TeamMember[];
}
export interface UpdateStartupInput {
    companyName?: string;
    tagline?: string;
    industry?: string;
    description?: string;
    problem?: string;
    solution?: string;
    marketSize?: string;
    businessModel?: string;
    revenue?: number;
    monthlyGrowthRate?: number;
    traction?: string;
    fundingStage?: FundingStage;
    amountRaising?: number;
    valuationCap?: number;
    geography?: string;
    website?: string;
    logoUrl?: string;
    pitchDeckUrl?: string;
    pitchDeckTextContent?: string;
    demoVideoUrl?: string;
    documentUrls?: string[];
    teamMembers?: TeamMember[];
}
