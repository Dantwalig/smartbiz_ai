// ============================================================================
// TYPE DEFINITIONS - src/types/index.ts
// ============================================================================

export interface User {
  id: string;
  name: string;
  phone: string;
  businessId: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  type: 'restaurant' | 'shop' | 'salon' | 'other';
  currency: 'RWF';
  owner: string;
  phone: string;
  address?: string;
  registrationNumber?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  businessId: string;
  amount: number;
  category: string;
  supplier: string;
  supplierId?: string;
  date: string;
  reference?: string;
  momoCode?: string;
  description?: string;
  synced: boolean;
  createdAt: string;
}

export interface Revenue {
  id: string;
  businessId: string;
  amount: number;
  date: string;
  source: string;
  description?: string;
  synced: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  phone?: string;
  totalSpend: number;
  transactionCount: number;
  avgMarginImpact: number;
  lastTransaction: string;
  alternativeSuggestion?: string;
  potentialSavings?: number;
}

export interface TaxRecord {
  month: string;
  businessId: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  turnoverTax: number;
  incomeTaxEstimate: number;
  totalTax: number;
  complianceScore: number;
  complianceNotes: string[];
}

export interface Insight {
  id: string;
  businessId: string;
  type: 'pricing' | 'supplier' | 'cost-reduction' | 'inventory' | 'marketing';
  title: string;
  description: string;
  estimatedImpact: number;
  priority: 'high' | 'medium' | 'low';
  actionSteps: string[];
  createdAt: string;
}

export interface HealthScore {
  businessId: string;
  score: number;
  profitStability: number;
  expenseControl: number;
  taxCompliance: number;
  supplierConcentration: number;
  improvementPlan: Array<{
    step: string;
    expectedImprovement: number;
    timeframe: string;
  }>;
  calculatedAt: string;
}

export interface OCRResult {
  amount: number;
  sender: string;
  senderPhone?: string;
  date: string;
  reference: string;
  suggestedCategory: string;
  confidence: number;
  rawText?: string;
}

export interface MonthlyReport {
  month: string;
  businessId: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  expensesByCategory: Record<string, number>;
  expensesBySupplier: Record<string, number>;
  revenueBySource: Record<string, number>;
  dayByDayRevenue: Array<{ date: string; amount: number }>;
  topExpenses: Expense[];
  taxEstimate: TaxRecord;
}

export interface QueuedTransaction {
  id: string;
  type: 'expense' | 'revenue' | 'ocr';
  data: any;
  timestamp: string;
  retries: number;
  status: 'pending' | 'failed' | 'synced';
}

export type ExpenseCategory = 
  | 'Food & Ingredients'
  | 'Utilities'
  | 'Rent'
  | 'Packaging'
  | 'Transportation'
  | 'Supplies'
  | 'Salaries'
  | 'Marketing'
  | 'Other';

export type RevenueSource = 
  | 'In-Store Sales'
  | 'Delivery'
  | 'Catering'
  | 'Online Orders'
  | 'Walk-in'
  | 'Other';