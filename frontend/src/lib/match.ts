import { StartupProfile, InvestorProfile } from '@fundify/shared';

export function calculateClientMatchScore(startup: StartupProfile, investor: InvestorProfile): number {
  const thesis = investor.thesis;
  if (!thesis) return 75; // Default fallback score

  // 1. Industry match (Weight: 25%)
  let industryScore = 50;
  const startupInd = startup.industry.toLowerCase();
  if (
    thesis.industries &&
    thesis.industries.some(i => i.toLowerCase().includes(startupInd) || startupInd.includes(i.toLowerCase()))
  ) {
    industryScore = 100;
  }

  // 2. Stage match (Weight: 20%)
  let stageScore = 50;
  if (thesis.stages && thesis.stages.includes(startup.fundingStage)) {
    stageScore = 100;
  }

  // 3. Ticket size & Raise match (Weight: 15%)
  let ticketScore = 70;
  const minCheck = thesis.ticketSizeMin || 0;
  const maxCheck = thesis.ticketSizeMax || 0;
  if (maxCheck > 0) {
    if (startup.amountRaising >= minCheck && startup.amountRaising <= maxCheck) {
      ticketScore = 100;
    } else if (startup.amountRaising < minCheck) {
      ticketScore = 60;
    } else {
      ticketScore = 65;
    }
  }

  // 4. Valuation Cap match (Weight: 15%)
  let valuationScore = 80;
  if (thesis.maxValuationCap && startup.valuationCap) {
    if (startup.valuationCap <= thesis.maxValuationCap) {
      valuationScore = 100;
    } else {
      valuationScore = 50;
    }
  }

  // 5. Revenue & Business Model (Weight: 15%)
  let revenueScore = 75;
  if (thesis.minRevenue !== undefined && startup.revenue !== undefined) {
    if (startup.revenue >= thesis.minRevenue) {
      revenueScore = 95;
    } else {
      revenueScore = 40;
    }
  }

  // 6. Geography (Weight: 10%)
  let geoScore = 85;
  const startupGeo = startup.geography.toLowerCase();
  if (thesis.geography && thesis.geography.some(g => startupGeo.includes(g.toLowerCase()))) {
    geoScore = 100;
  }

  // Total weighted score
  const totalScore = Math.round(
    industryScore * 0.25 +
    stageScore * 0.20 +
    ticketScore * 0.15 +
    valuationScore * 0.15 +
    revenueScore * 0.15 +
    geoScore * 0.10
  );

  return totalScore;
}
