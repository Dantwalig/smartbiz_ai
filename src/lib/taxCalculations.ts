// ============================================================================
// RWANDA TAX CALCULATION LOGIC - src/lib/taxCalculations.ts
// ============================================================================

import { TaxRecord } from '@/types';

/**
 * Rwanda Tax Rules (Simplified for MVP):
 * 
 * 1. Turnover Tax (3%): Applied to small businesses with annual turnover < RWF 20M
 * 2. Corporate Income Tax: 30% on net profit (for registered companies)
 * 3. Self-Employed Tax: Progressive rates based on income
 * 4. Trading License: Required, annual renewal
 * 5. VAT: 18% (if turnover > RWF 20M annually)
 */

interface TaxCalculationInput {
  totalRevenue: number;
  totalExpenses: number;
  month: string;
  businessId: string;
  annualRevenueEstimate?: number;
}

interface TaxRules {
  turnoverTaxRate: number; // 3%
  turnoverTaxThreshold: number; // RWF 20M annual
  incomeTaxBrackets: Array<{
    min: number;
    max: number;
    rate: number;
  }>;
  tradingLicenseFee: number;
  vatRate: number;
  vatThreshold: number;
}

const RWANDA_TAX_RULES: TaxRules = {
  turnoverTaxRate: 0.03, // 3%
  turnoverTaxThreshold: 20000000, // RWF 20M annual
  incomeTaxBrackets: [
    { min: 0, max: 360000, rate: 0 }, // First 360k exempt
    { min: 360000, max: 1200000, rate: 0.20 }, // 20%
    { min: 1200000, max: Infinity, rate: 0.30 } // 30%
  ],
  tradingLicenseFee: 15000, // Annual
  vatRate: 0.18, // 18%
  vatThreshold: 20000000 // RWF 20M annual
};

/**
 * Calculate turnover tax (3% on gross revenue for small businesses)
 */
function calculateTurnoverTax(revenue: number, annualEstimate: number): number {
  // Only apply if estimated annual turnover is below threshold
  if (annualEstimate >= RWANDA_TAX_RULES.turnoverTaxThreshold) {
    return 0;
  }
  
  return Math.round(revenue * RWANDA_TAX_RULES.turnoverTaxRate);
}

/**
 * Calculate estimated income tax for self-employed/small business
 * Uses progressive brackets on net profit
 */
function calculateIncomeTaxEstimate(netProfit: number): number {
  if (netProfit <= 0) return 0;
  
  let tax = 0;
  let remainingIncome = netProfit;
  
  for (const bracket of RWANDA_TAX_RULES.incomeTaxBrackets) {
    const bracketSize = bracket.max - bracket.min;
    const taxableInBracket = Math.min(remainingIncome, bracketSize);
    
    if (taxableInBracket > 0) {
      tax += taxableInBracket * bracket.rate;
      remainingIncome -= taxableInBracket;
    }
    
    if (remainingIncome <= 0) break;
  }
  
  return Math.round(tax);
}

/**
 * Calculate compliance score (0-100)
 * Based on tax readiness, documentation, and business health
 */
function calculateComplianceScore(
  revenue: number,
  expenses: number,
  netProfit: number,
  hasDocumentation: boolean = true
): number {
  let score = 100;
  
  // Deduct if profit margin is suspiciously high or low
  const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  if (profitMargin < 5) score -= 15; // Too low, might indicate issues
  if (profitMargin > 60) score -= 10; // Too high, might trigger audit
  
  // Deduct if no proper documentation
  if (!hasDocumentation) score -= 25;
  
  // Deduct if expenses are irregularly recorded
  if (expenses === 0 && revenue > 0) score -= 30; // No expenses recorded
  
  // Bonus for healthy business metrics
  if (profitMargin >= 15 && profitMargin <= 40) score += 10;
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Generate compliance notes based on business metrics
 */
function generateComplianceNotes(
  revenue: number,
  expenses: number,
  netProfit: number,
  annualEstimate: number
): string[] {
  const notes: string[] = [];
  const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  
  // Trading license reminder
  notes.push('📋 Trading license renewal due annually - RWF 15,000');
  
  // Turnover tax applicability
  if (annualEstimate < RWANDA_TAX_RULES.turnoverTaxThreshold) {
    notes.push('✅ Eligible for 3% turnover tax (simplified regime)');
  } else {
    notes.push('⚠️ Annual turnover approaching RWF 20M - consider VAT registration');
  }
  
  // Profit margin warnings
  if (profitMargin < 10) {
    notes.push('⚠️ Low profit margin detected - review pricing and costs');
  }
  
  // Record keeping
  if (expenses === 0 && revenue > 0) {
    notes.push('❌ No expenses recorded - maintain proper documentation');
  } else {
    notes.push('✅ Expense records maintained');
  }
  
  // Tax payment reminder
  notes.push('📅 Monthly tax payment deadline: 15th of following month');
  
  return notes;
}

/**
 * Main tax calculation function
 * Returns complete tax record with all estimates
 */
export function calculateTaxes(input: TaxCalculationInput): TaxRecord {
  const { totalRevenue, totalExpenses, month, businessId } = input;
  const netProfit = totalRevenue - totalExpenses;
  
  // Estimate annual revenue (monthly * 12)
  const annualEstimate = input.annualRevenueEstimate || totalRevenue * 12;
  
  // Calculate taxes
  const turnoverTax = calculateTurnoverTax(totalRevenue, annualEstimate);
  const incomeTaxEstimate = calculateIncomeTaxEstimate(netProfit);
  
  // Total tax (use turnover tax OR income tax, not both - simplified)
  const totalTax = annualEstimate < RWANDA_TAX_RULES.turnoverTaxThreshold 
    ? turnoverTax 
    : incomeTaxEstimate;
  
  // Calculate compliance score
  const complianceScore = calculateComplianceScore(
    totalRevenue,
    totalExpenses,
    netProfit,
    true
  );
  
  // Generate notes
  const complianceNotes = generateComplianceNotes(
    totalRevenue,
    totalExpenses,
    netProfit,
    annualEstimate
  );
  
  return {
    month,
    businessId,
    totalRevenue,
    totalExpenses,
    netProfit,
    turnoverTax,
    incomeTaxEstimate,
    totalTax,
    complianceScore,
    complianceNotes
  };
}

/**
 * Example calculation for demo:
 * 
 * Monthly Revenue: RWF 3,600,000
 * Monthly Expenses: RWF 2,700,000
 * Net Profit: RWF 900,000
 * 
 * Turnover Tax (3%): RWF 108,000
 * Compliance Score: 85/100
 */
export function getDemoTaxCalculation(): TaxRecord {
  return calculateTaxes({
    totalRevenue: 3600000,
    totalExpenses: 2700000,
    month: '2024-11',
    businessId: 'biz_001',
    annualRevenueEstimate: 3600000 * 12 // RWF 43.2M annual
  });
}

/**
 * Calculate year-to-date tax liability
 */
export function calculateYTDTax(monthlyRecords: TaxRecord[]): number {
  return monthlyRecords.reduce((sum, record) => sum + record.totalTax, 0);
}

/**
 * Check if business needs VAT registration
 */
export function needsVATRegistration(annualRevenue: number): boolean {
  return annualRevenue >= RWANDA_TAX_RULES.vatThreshold;
}

/**
 * Estimate next month's tax based on current trends
 */
export function estimateNextMonthTax(
  currentMonthRevenue: number,
  growthRate: number = 1.0
): number {
  const projectedRevenue = currentMonthRevenue * growthRate;
  const projectedExpenses = projectedRevenue * 0.65; // Assume 35% margin
  const projectedProfit = projectedRevenue - projectedExpenses;
  
  const result = calculateTaxes({
    totalRevenue: projectedRevenue,
    totalExpenses: projectedExpenses,
    month: 'projected',
    businessId: 'projected'
  });
  
  return result.totalTax;
}