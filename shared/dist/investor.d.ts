import { FundingStage, VerificationStatus } from './startup.js';
export interface InvestmentThesis {
    industries: string[];
    stages: FundingStage[];
    geography: string[];
    ticketSizeMin: number;
    ticketSizeMax: number;
    maxValuationCap?: number;
    minRevenue?: number;
    businessModels: string[];
    riskAppetite: 'LOW' | 'BALANCED' | 'HIGH';
}
export interface PastInvestment {
    companyName: string;
    stage: string;
    year: number;
    description?: string;
}
export interface InvestorProfile {
    id: string;
    userId: string;
    firmName: string;
    investorType: 'ANGEL' | 'VC' | 'FAMILY_OFFICE' | 'SYNDICATE';
    bio: string;
    website?: string;
    linkedinUrl?: string;
    thesis: InvestmentThesis;
    pastInvestments: PastInvestment[];
    verificationStatus: VerificationStatus;
    createdAt: string;
    updatedAt: string;
}
export type CreateInvestorInput = Omit<InvestorProfile, 'id' | 'userId' | 'verificationStatus' | 'createdAt' | 'updatedAt'>;
export type UpdateInvestorInput = Partial<CreateInvestorInput>;
