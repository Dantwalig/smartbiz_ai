// ============================================================================
// BUSINESS HEALTH SCORE ALGORITHM - src/lib/healthScore.ts
// ============================================================================

import { HealthScore, Revenue, Expense, Supplier, TaxRecord } from '@/types';

/**
 * Business Health Score (0-100)
 * 
 * Weighted Scoring:
 * - Profit Stability: 40%
 * - Expense Control: 25%
 * - Tax Compliance: 20%
 * - Supplier Concentration: 15%
 */

interface HealthScoreInputs {
  revenues: Revenue[];
  expenses: Expense[];
  suppliers: Supplier[];
  taxRecord: TaxRecord;
  businessId: string;
}

/**
 * Calculate profit stability score (0-100)
 * Measures consistency and growth of profits
 */
function calculateProfitStability(revenues: Revenue[], expenses: Expense[]): number {
  if (revenues.length < 7) return 50; // Not enough data
  
  // Calculate weekly profits
  const weeklyProfits: number[] = [];
  for (let i = 0; i < revenues.length; i += 7) {
    const weekRevenue = revenues.slice(i, i + 7).reduce((sum, r) => sum + r.amount, 0);
    const weekExpenses = expenses.slice(i, i + 7).reduce((sum, e) => sum + e.amount, 0);
    weeklyProfits.push(weekRevenue - weekExpenses);
  }
  
  if (weeklyProfits.length < 2) return 60;
  
  // Calculate coefficient of variation (lower is more stable)
  const avg = weeklyProfits.reduce((sum, p) => sum + p, 0) / weeklyProfits.length;
  const variance = weeklyProfits.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / weeklyProfits.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = avg !== 0 ? stdDev / Math.abs(avg) : 1;
  
  // Score: lower variation = higher score
  let stabilityScore = Math.max(0, 100 - (coefficientOfVariation * 100));
  
  // Growth bonus: check if recent weeks are trending up
  const recentAvg = weeklyProfits.slice(-2).reduce((sum, p) => sum + p, 0) / 2;
  const olderAvg = weeklyProfits.slice(0, 2).reduce((sum, p) => sum + p, 0) / 2;
  
  if (recentAvg > olderAvg * 1.1) {
    stabilityScore = Math.min(100, stabilityScore + 10); // Growth bonus
  }
  
  // Penalty for negative profits
  const negativeProfits = weeklyProfits.filter(p => p < 0).length;
  stabilityScore -= (negativeProfits / weeklyProfits.length) * 30;
  
  return Math.max(0, Math.min(100, stabilityScore));
}

/**
 * Calculate expense control score (0-100)
 * Measures how well expenses are managed relative to revenue
 */
function calculateExpenseControl(revenues: Revenue[], expenses: Expense[]): number {
  const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  if (totalRevenue === 0) return 0;
  
  const expenseRatio = totalExpenses / totalRevenue;
  const profitMargin = ((totalRevenue - totalExpenses) / totalRevenue) * 100;
  
  let score = 100;
  
  // Optimal expense ratio is 60-70% (30-40% profit margin)
  if (expenseRatio > 0.85) {
    score = 30; // Very high expenses
  } else if (expenseRatio > 0.75) {
    score = 60; // High expenses
  } else if (expenseRatio >= 0.60 && expenseRatio <= 0.70) {
    score = 100; // Optimal range
  } else if (expenseRatio < 0.50) {
    score = 85; // Very efficient, but might be under-investing
  } else {
    score = 80; // Good range
  }
  
  // Bonus for consistent expense tracking
  const daysWithExpenses = new Set(expenses.map(e => e.date)).size;
  const daysWithRevenue = new Set(revenues.map(r => r.date)).size;
  const trackingRatio = daysWithExpenses / Math.max(daysWithRevenue, 1);
  
  if (trackingRatio > 0.8) {
    score = Math.min(100, score + 5); // Good tracking bonus
  }
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate tax compliance score (0-100)
 * Based on tax record compliance score and business metrics
 */
function calculateTaxCompliance(taxRecord: TaxRecord): number {
  let score = taxRecord.complianceScore;
  
  // Bonus for positive profit
  if (taxRecord.netProfit > 0) {
    score = Math.min(100, score + 5);
  }
  
  // Penalty if tax liability is very high relative to profit
  const taxRatio = taxRecord.totalTax / Math.max(taxRecord.netProfit, 1);
  if (taxRatio > 0.5) {
    score -= 10; // Tax burden too high
  }
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate supplier concentration score (0-100)
 * Measures risk from over-reliance on few suppliers
 */
function calculateSupplierConcentration(suppliers: Supplier[], totalExpenses: number): number {
  if (suppliers.length === 0) return 50;
  
  const totalSupplierSpend = suppliers.reduce((sum, s) => sum + s.totalSpend, 0);
  
  // Calculate Herfindahl-Hirschman Index (HHI) for concentration
  const marketShares = suppliers.map(s => (s.totalSpend / totalSupplierSpend) * 100);
  const hhi = marketShares.reduce((sum, share) => sum + Math.pow(share, 2), 0);
  
  let score = 100;
  
  // HHI interpretation:
  // < 1500: Not concentrated (good diversification)
  // 1500-2500: Moderate concentration
  // > 2500: High concentration (risky)
  
  if (hhi > 2500) {
    score = 40; // High concentration risk
  } else if (hhi > 1500) {
    score = 70; // Moderate concentration
  } else {
    score = 95; // Good diversification
  }
  
  // Bonus for having multiple suppliers
  if (suppliers.length >= 5) {
    score = Math.min(100, score + 10);
  }
  
  // Penalty if top supplier is > 50% of spend
  const topSupplierShare = Math.max(...marketShares);
  if (topSupplierShare > 50) {
    score -= 15;
  }
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Generate improvement plan based on scores
 */
function generateImprovementPlan(
  profitStability: number,
  expenseControl: number,
  taxCompliance: number,
  supplierConcentration: number
): Array<{ step: string; expectedImprovement: number; timeframe: string }> {
  const plan: Array<{ step: string; expectedImprovement: number; timeframe: string }> = [];
  
  // Identify weakest areas
  const scores = [
    { name: 'profitStability', score: profitStability, weight: 0.40 },
    { name: 'expenseControl', score: expenseControl, weight: 0.25 },
    { name: 'taxCompliance', score: taxCompliance, weight: 0.20 },
    { name: 'supplierConcentration', score: supplierConcentration, weight: 0.15 }
  ].sort((a, b) => a.score - b.score);
  
  // Generate steps for top 3 weakest areas
  scores.slice(0, 3).forEach(item => {
    switch (item.name) {
      case 'profitStability':
        plan.push({
          step: 'Stabilize daily revenue by implementing loyalty program and consistent menu pricing',
          expectedImprovement: Math.round((100 - item.score) * item.weight * 0.6),
          timeframe: '30 days'
        });
        break;
      case 'expenseControl':
        plan.push({
          step: 'Reduce expenses by 10% through bulk purchasing and supplier negotiations',
          expectedImprovement: Math.round((100 - item.score) * item.weight * 0.7),
          timeframe: '60 days'
        });
        break;
      case 'taxCompliance':
        plan.push({
          step: 'Improve record-keeping and ensure all expenses are properly documented',
          expectedImprovement: Math.round((100 - item.score) * item.weight * 0.8),
          timeframe: '30 days'
        });
        break;
      case 'supplierConcentration':
        plan.push({
          step: 'Diversify suppliers by adding 2-3 alternative vendors for key categories',
          expectedImprovement: Math.round((100 - item.score) * item.weight * 0.5),
          timeframe: '90 days'
        });
        break;
    }
  });
  
  return plan;
}

/**
 * Calculate complete business health score
 */
export function calculateHealthScore(inputs: HealthScoreInputs): HealthScore {
  const { revenues, expenses, suppliers, taxRecord, businessId } = inputs;
  
  // Calculate component scores
  const profitStability = calculateProfitStability(revenues, expenses);
  const expenseControl = calculateExpenseControl(revenues, expenses);
  const taxCompliance = calculateTaxCompliance(taxRecord);
  
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const supplierConcentration = calculateSupplierConcentration(suppliers, totalExpenses);
  
  // Calculate weighted overall score
  const overallScore = Math.round(
    profitStability * 0.40 +
    expenseControl * 0.25 +
    taxCompliance * 0.20 +
    supplierConcentration * 0.15
  );
  
  // Generate improvement plan
  const improvementPlan = generateImprovementPlan(
    profitStability,
    expenseControl,
    taxCompliance,
    supplierConcentration
  );
  
  return {
    businessId,
    score: overallScore,
    profitStability: Math.round(profitStability),
    expenseControl: Math.round(expenseControl),
    taxCompliance: Math.round(taxCompliance),
    supplierConcentration: Math.round(supplierConcentration),
    improvementPlan,
    calculatedAt: new Date().toISOString()
  };
}

/**
 * Example calculation for demo business:
 * 
 * Profit Stability: 75/100 (consistent profits, slight growth)
 * Expense Control: 82/100 (68% expense ratio, good tracking)
 * Tax Compliance: 85/100 (from tax calculation)
 * Supplier Concentration: 65/100 (3 main suppliers, moderate concentration)
 * 
 * Overall Score: 77/100
 * 
 * Improvement Plan:
 * 1. Diversify suppliers (90 days) → +3 points
 * 2. Stabilize revenue (30 days) → +4 points
 * 3. Reduce expense ratio (60 days) → +2 points
 */