export interface MatchFactors {
  industry: number;
  stage: number;
  businessModel: number;
  revenue: number;
  ticketSize: number;
  valuation: number;
  geography: number;
  riskProfile: number;
}

export interface MatchResult {
  id: string;
  startupId: string;
  investorId: string;
  investorName?: string;
  score: number; // 0 to 100
  factors: MatchFactors;
  explanation: string;
  highlights: string[];
  concerns: string[];
  createdAt: string;
}
