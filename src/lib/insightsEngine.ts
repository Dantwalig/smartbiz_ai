// ============================================================================
// AI INSIGHTS & RECOMMENDATION ENGINE - src/lib/insightsEngine.ts
// ============================================================================

import { Insight, Expense, Revenue, Supplier } from '@/types';

/**
 * LLM Prompt Templates for generating contextual business insights
 * In production, these would be sent to Claude API or similar
 */

export const INSIGHT_PROMPTS = {
  pricing: `Analyze this restaurant's sales data and provide pricing recommendations:
  
  Current Data:
  - Average daily revenue: {avgRevenue} RWF
  - Top-selling items: {topItems}
  - Competitor prices: {competitorPrices}
  - Profit margin: {profitMargin}%
  
  Generate a specific pricing recommendation with:
  1. Which item(s) to adjust
  2. Suggested new price
  3. Estimated monthly revenue impact in RWF
  4. Customer retention considerations
  
  Format as JSON: {title, description, estimatedImpact, actionSteps[]}`,
  
  supplier: `Analyze supplier spending patterns and recommend optimizations:
  
  Supplier Data:
  - Top supplier: {supplierName} - {monthlySpend} RWF/month
  - Transaction frequency: {frequency}
  - Margin impact: {marginImpact}%
  - Alternative suppliers: {alternatives}
  
  Provide recommendation to:
  1. Identify if current supplier is cost-effective
  2. Suggest alternative suppliers with estimated savings
  3. Include quality/reliability considerations
  4. Calculate potential monthly savings in RWF
  
  Format as JSON: {title, description, estimatedImpact, actionSteps[]}`,
  
  costReduction: `Identify cost reduction opportunities from expense patterns:
  
  Expense Analysis:
  - Total monthly expenses: {totalExpenses} RWF
  - Category breakdown: {categoryBreakdown}
  - Frequent small purchases: {smallPurchases}
  - Bulk buying opportunities: {bulkOpportunities}
  
  Suggest:
  1. Specific cost-cutting measures
  2. Bulk purchase opportunities
  3. Waste reduction strategies
  4. Estimated monthly savings in RWF
  
  Format as JSON: {title, description, estimatedImpact, actionSteps[]}`,
  
  growth: `Generate growth and scaling recommendations:
  
  Business Metrics:
  - Monthly revenue trend: {revenueTrend}
  - Customer frequency: {customerFrequency}
  - Peak hours/days: {peakTimes}
  - Capacity utilization: {capacity}%
  
  Recommend strategies for:
  1. Increasing customer frequency
  2. Upselling opportunities
  3. Expanding revenue streams
  4. Marketing tactics with estimated impact
  
  Format as JSON: {title, description, estimatedImpact, actionSteps[]}`
};

/**
 * Generate pricing insights based on revenue patterns
 */
export function generatePricingInsight(
  revenues: Revenue[],
  avgMargin: number
): Insight | null {
  const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
  const avgDailyRevenue = totalRevenue / revenues.length;
  
  // If margin is below 20%, suggest price increase
  if (avgMargin < 20) {
    const suggestedIncrease = 0.10; // 10% increase
    const estimatedImpact = Math.round(totalRevenue * suggestedIncrease);
    
    return {
      id: `ins_pricing_${Date.now()}`,
      businessId: 'biz_001',
      type: 'pricing',
      title: 'Increase Menu Prices by 10%',
      description: `Your profit margin of ${avgMargin.toFixed(1)}% is below industry standard (25-30%). A modest 10% price increase on top items could significantly boost profitability without major customer impact. Focus on premium dishes first.`,
      estimatedImpact,
      priority: 'high',
      actionSteps: [
        'Identify top 5 best-selling dishes',
        'Research competitor pricing for similar items',
        'Test 10% increase on premium items for 2 weeks',
        'Monitor customer feedback and sales volume',
        'Adjust based on results'
      ],
      createdAt: new Date().toISOString()
    };
  }
  
  // If revenue is growing, suggest adding premium items
  const recentRevenue = revenues.slice(-7).reduce((sum, r) => sum + r.amount, 0) / 7;
  const olderRevenue = revenues.slice(0, 7).reduce((sum, r) => sum + r.amount, 0) / 7;
  
  if (recentRevenue > olderRevenue * 1.1) {
    return {
      id: `ins_pricing_${Date.now()}`,
      businessId: 'biz_001',
      type: 'pricing',
      title: 'Launch Premium Menu Items',
      description: `Sales are up ${((recentRevenue/olderRevenue - 1) * 100).toFixed(0)}%! Capitalize on growth by introducing 2-3 premium dishes at 30% higher prices. Growing customer base indicates willingness to spend more.`,
      estimatedImpact: Math.round(avgDailyRevenue * 30 * 0.15), // 15% uplift
      priority: 'medium',
      actionSteps: [
        'Design 2-3 premium dishes with unique ingredients',
        'Price at 30-40% above standard menu',
        'Create appealing menu descriptions',
        'Promote via social media and in-store signage',
        'Track premium item sales weekly'
      ],
      createdAt: new Date().toISOString()
    };
  }
  
  return null;
}

/**
 * Generate supplier optimization insights
 */
export function generateSupplierInsight(suppliers: Supplier[]): Insight | null {
  // Find supplier with highest cost and negative margin impact
  const problematicSupplier = suppliers
    .filter(s => s.avgMarginImpact < -10)
    .sort((a, b) => a.avgMarginImpact - b.avgMarginImpact)[0];
  
  if (!problematicSupplier) return null;
  
  const potentialSavings = problematicSupplier.potentialSavings || 
    Math.round(problematicSupplier.totalSpend * 0.12);
  
  return {
    id: `ins_supplier_${Date.now()}`,
    businessId: 'biz_001',
    type: 'supplier',
    title: `Switch from ${problematicSupplier.name}`,
    description: `${problematicSupplier.name} is ${Math.abs(problematicSupplier.avgMarginImpact)}% above market rate. ${problematicSupplier.alternativeSuggestion || 'Alternative suppliers'} offer similar quality at lower prices. Monthly spend: ${problematicSupplier.totalSpend.toLocaleString()} RWF.`,
    estimatedImpact: potentialSavings,
    priority: 'high',
    actionSteps: [
      `Contact ${problematicSupplier.alternativeSuggestion || 'alternative suppliers'} for quotes`,
      'Order trial batch to verify quality',
      'Compare prices and negotiate bulk discounts',
      'Gradually transition if quality is acceptable',
      `Track savings over 3 months`
    ],
    createdAt: new Date().toISOString()
  };
}

/**
 * Generate cost reduction insights
 */
export function generateCostReductionInsight(expenses: Expense[]): Insight | null {
  // Group by category
  const byCategory: Record<string, number> = {};
  expenses.forEach(exp => {
    byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount;
  });
  
  // Find categories with frequent small purchases
  const packagingExpenses = expenses.filter(e => e.category === 'Packaging');
  
  if (packagingExpenses.length > 4) {
    // Frequent small purchases detected
    const totalPackaging = packagingExpenses.reduce((sum, e) => sum + e.amount, 0);
    const estimatedSavings = Math.round(totalPackaging * 0.15); // 15% savings via bulk
    
    return {
      id: `ins_cost_${Date.now()}`,
      businessId: 'biz_001',
      type: 'cost-reduction',
      title: 'Switch to Bulk Packaging Orders',
      description: `You're making ${packagingExpenses.length} separate packaging purchases. Consolidating to monthly bulk orders can save 15% through volume discounts and reduced delivery fees. Current monthly spend: ${totalPackaging.toLocaleString()} RWF.`,
      estimatedImpact: estimatedSavings,
      priority: 'medium',
      actionSteps: [
        'Calculate average monthly packaging needs',
        'Contact bulk packaging suppliers for quotes',
        'Arrange storage space for monthly inventory',
        'Place first bulk order and track usage',
        'Compare costs after 2 months'
      ],
      createdAt: new Date().toISOString()
    };
  }
  
  // Check for high utility costs
  const utilities = byCategory['Utilities'] || 0;
  if (utilities > 100000) {
    return {
      id: `ins_cost_${Date.now()}`,
      businessId: 'biz_001',
      type: 'cost-reduction',
      title: 'Reduce Utility Costs',
      description: `Monthly utility costs (${utilities.toLocaleString()} RWF) are above average. Energy-efficient equipment and better practices could reduce costs by 20-30%.`,
      estimatedImpact: Math.round(utilities * 0.25),
      priority: 'medium',
      actionSteps: [
        'Audit current energy usage patterns',
        'Switch to LED lighting throughout',
        'Service refrigeration equipment for efficiency',
        'Implement power-off checklist for closing time',
        'Monitor utility bills monthly'
      ],
      createdAt: new Date().toISOString()
    };
  }
  
  return null;
}

/**
 * Generate marketing/growth insights
 */
export function generateGrowthInsight(revenues: Revenue[]): Insight | null {
  // Analyze day-of-week patterns
  const revenueByDay: Record<number, number[]> = {};
  
  revenues.forEach(rev => {
    const dayOfWeek = new Date(rev.date).getDay();
    if (!revenueByDay[dayOfWeek]) revenueByDay[dayOfWeek] = [];
    revenueByDay[dayOfWeek].push(rev.amount);
  });
  
  // Calculate averages
  const dayAverages = Object.entries(revenueByDay).map(([day, amounts]) => ({
    day: parseInt(day),
    avg: amounts.reduce((sum, a) => sum + a, 0) / amounts.length
  }));
  
  const weekendAvg = dayAverages.filter(d => d.day === 0 || d.day === 6)
    .reduce((sum, d) => sum + d.avg, 0) / 2;
  const weekdayAvg = dayAverages.filter(d => d.day > 0 && d.day < 6)
    .reduce((sum, d) => sum + d.avg, 0) / 5;
  
  // If weekend is significantly higher, suggest weekend special
  if (weekendAvg > weekdayAvg * 1.3) {
    const upliftPotential = Math.round((weekendAvg - weekdayAvg) * 8); // 8 weekends/month
    
    return {
      id: `ins_growth_${Date.now()}`,
      businessId: 'biz_001',
      type: 'marketing',
      title: 'Launch Weekend Special Menu',
      description: `Weekend sales are ${((weekendAvg/weekdayAvg - 1) * 100).toFixed(0)}% higher than weekdays. A premium weekend menu could capture more high-value customers. Current weekend average: ${Math.round(weekendAvg).toLocaleString()} RWF.`,
      estimatedImpact: upliftPotential,
      priority: 'high',
      actionSteps: [
        'Design 3-4 premium weekend-only dishes',
        'Price 20-30% above regular menu',
        'Create social media campaign (Thu-Fri)',
        'Offer early-bird discount (before 1 PM)',
        'Track weekend customer count and spend'
      ],
      createdAt: new Date().toISOString()
    };
  }
  
  // Suggest loyalty program if revenue is stable
  const avgRevenue = revenues.reduce((sum, r) => sum + r.amount, 0) / revenues.length;
  
  return {
    id: `ins_growth_${Date.now()}`,
    businessId: 'biz_001',
    type: 'marketing',
    title: 'Launch Simple Loyalty Program',
    description: `With stable sales of ${Math.round(avgRevenue).toLocaleString()} RWF/day, a "Buy 10, Get 1 Free" card program could increase customer frequency by 15-20%.`,
    estimatedImpact: Math.round(avgRevenue * 30 * 0.17),
    priority: 'medium',
    actionSteps: [
      'Design simple punch card or phone-based system',
      'Promote to every customer for 2 weeks',
      'Track repeat customer frequency',
      'Analyze impact after 1 month',
      'Adjust rewards if needed'
    ],
    createdAt: new Date().toISOString()
  };
}

/**
 * Generate all insights for a business
 */
export function generateAllInsights(
  revenues: Revenue[],
  expenses: Expense[],
  suppliers: Supplier[],
  avgMargin: number
): Insight[] {
  const insights: Insight[] = [];
  
  const pricingInsight = generatePricingInsight(revenues, avgMargin);
  if (pricingInsight) insights.push(pricingInsight);
  
  const supplierInsight = generateSupplierInsight(suppliers);
  if (supplierInsight) insights.push(supplierInsight);
  
  const costInsight = generateCostReductionInsight(expenses);
  if (costInsight) insights.push(costInsight);
  
  const growthInsight = generateGrowthInsight(revenues);
  if (growthInsight) insights.push(growthInsight);
  
  // Sort by priority and estimated impact
  return insights.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.estimatedImpact - a.estimatedImpact;
  });
}