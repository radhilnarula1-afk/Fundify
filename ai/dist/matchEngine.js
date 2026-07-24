"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateMatchScore = calculateMatchScore;
function calculateMatchScore(startup, investor) {
    const thesis = investor.thesis;
    const highlights = [];
    const concerns = [];
    // 1. Industry match (Weight: 25%)
    let industryScore = 50;
    if (thesis.industries.some(i => i.toLowerCase().includes(startup.industry.toLowerCase()) || startup.industry.toLowerCase().includes(i.toLowerCase()))) {
        industryScore = 100;
        highlights.push(`Direct sector alignment with investor's primary focus in ${startup.industry}`);
    }
    else {
        concerns.push(`Industry (${startup.industry}) is outside primary target sectors`);
    }
    // 2. Stage match (Weight: 20%)
    let stageScore = 50;
    if (thesis.stages.includes(startup.fundingStage)) {
        stageScore = 100;
        highlights.push(`Funding stage (${startup.fundingStage.replace('_', ' ')}) aligns with thesis stage focus`);
    }
    else {
        concerns.push(`Funding stage (${startup.fundingStage}) does not match preferred stages`);
    }
    // 3. Ticket size & Raise match (Weight: 15%)
    let ticketScore = 70;
    if (startup.amountRaising >= thesis.ticketSizeMin && startup.amountRaising <= thesis.ticketSizeMax) {
        ticketScore = 100;
        highlights.push(`Raise amount ($${(startup.amountRaising / 1e6).toFixed(1)}M) fits ticket range ($${(thesis.ticketSizeMin / 1e6).toFixed(1)}M - $${(thesis.ticketSizeMax / 1e6).toFixed(1)}M)`);
    }
    else if (startup.amountRaising < thesis.ticketSizeMin) {
        ticketScore = 60;
        concerns.push(`Raise amount is below investor's minimum check size`);
    }
    else {
        ticketScore = 65;
        concerns.push(`Raise amount exceeds typical check size for this fund`);
    }
    // 4. Valuation Cap match (Weight: 15%)
    let valuationScore = 80;
    if (thesis.maxValuationCap && startup.valuationCap) {
        if (startup.valuationCap <= thesis.maxValuationCap) {
            valuationScore = 100;
            highlights.push(`Valuation cap ($${(startup.valuationCap / 1e6).toFixed(1)}M) is below maximum threshold ($${(thesis.maxValuationCap / 1e6).toFixed(1)}M)`);
        }
        else {
            valuationScore = 50;
            concerns.push(`Valuation cap ($${(startup.valuationCap / 1e6).toFixed(1)}M) exceeds maximum cap ($${(thesis.maxValuationCap / 1e6).toFixed(1)}M)`);
        }
    }
    // 5. Revenue & Business Model (Weight: 15%)
    let revenueScore = 75;
    if (thesis.minRevenue !== undefined) {
        if (startup.revenue >= thesis.minRevenue) {
            revenueScore = 95;
            highlights.push(`ARR ($${startup.revenue.toLocaleString()}) meets minimum revenue threshold`);
        }
        else {
            revenueScore = 40;
            concerns.push(`Revenue ($${startup.revenue.toLocaleString()}) is below minimum requirement`);
        }
    }
    // 6. Geography (Weight: 10%)
    let geoScore = 85;
    if (thesis.geography.some(g => startup.geography.toLowerCase().includes(g.toLowerCase()))) {
        geoScore = 100;
        highlights.push(`Geographic proximity (${startup.geography})`);
    }
    // Total weighted score
    const totalScore = Math.round(industryScore * 0.25 +
        stageScore * 0.20 +
        ticketScore * 0.15 +
        valuationScore * 0.15 +
        revenueScore * 0.15 +
        geoScore * 0.10);
    const factors = {
        industry: industryScore,
        stage: stageScore,
        businessModel: 85,
        revenue: revenueScore,
        ticketSize: ticketScore,
        valuation: valuationScore,
        geography: geoScore,
        riskProfile: 85
    };
    const explanation = `${totalScore}% Match: ${startup.companyName} demonstrates ${highlights.slice(0, 2).join(' and ').toLowerCase()}.`;
    return {
        id: `match-${startup.id}-${investor.id}`,
        startupId: startup.id,
        investorId: investor.id,
        score: totalScore,
        factors,
        explanation,
        highlights,
        concerns,
        createdAt: new Date().toISOString()
    };
}
