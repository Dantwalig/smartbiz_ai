import { Business, Supplier, Expense, Revenue, Insight } from '@/types';

export const DEMO_BUSINESS: Business = {
  id: 'biz_001',
  name: 'Mama Ange Kitchen',
  type: 'restaurant',
  currency: 'RWF',
  owner: 'Angelique Uwase',
  phone: '+250788123456',
  address: 'KN 5 Ave, Kigali',
  registrationNumber: 'RW-2023-45678',
  createdAt: '2023-06-15T10:00:00Z'
};

export const DEMO_SUPPLIERS: Supplier[] = [
  {
    id: 'sup_001',
    name: 'Fresh Meat Suppliers Ltd',
    category: 'Food & Ingredients',
    phone: '+250788234567',
    totalSpend: 450000,
    transactionCount: 12,
    avgMarginImpact: -15,
    lastTransaction: '2024-11-18',
    alternativeSuggestion: 'Nyarugenge Butchery',
    potentialSavings: 45000
  },
  {
    id: 'sup_002',
    name: 'Green Valley Vegetables',
    category: 'Food & Ingredients',
    phone: '+250788345678',
    totalSpend: 280000,
    transactionCount: 20,
    avgMarginImpact: -8,
    lastTransaction: '2024-11-19',
    alternativeSuggestion: 'Kimironko Market Direct',
    potentialSavings: 28000
  },
  {
    id: 'sup_003',
    name: 'Kigali Packaging Co',
    category: 'Packaging',
    phone: '+250788456789',
    totalSpend: 120000,
    transactionCount: 8,
    avgMarginImpact: -12,
    lastTransaction: '2024-11-17',
    alternativeSuggestion: 'Bulk Packaging Warehouse',
    potentialSavings: 18000
  },
  {
    id: 'sup_004',
    name: 'City Utilities Board',
    category: 'Utilities',
    totalSpend: 85000,
    transactionCount: 3,
    avgMarginImpact: -5,
    lastTransaction: '2024-11-15'
  },
  {
    id: 'sup_005',
    name: 'Quick Transport Services',
    category: 'Transportation',
    phone: '+250788567890',
    totalSpend: 65000,
    transactionCount: 15,
    avgMarginImpact: -7,
    lastTransaction: '2024-11-19'
  }
];

// Generate 30 days of demo revenue data
export const generateDemoRevenue = (): Revenue[] => {
  const revenues: Revenue[] = [];
  const today = new Date();
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    
    // Weekend spike logic
    const baseAmount = 120000;
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.6 : 1.0;
    const randomVariation = 0.8 + Math.random() * 0.4; // 80% to 120%
    const amount = Math.round(baseAmount * weekendMultiplier * randomVariation);
    
    revenues.push({
      id: `rev_${i.toString().padStart(3, '0')}`,
      businessId: 'biz_001',
      amount,
      date: dateStr,
      source: dayOfWeek === 0 || dayOfWeek === 6 ? 'In-Store Sales' : 'Walk-in',
      description: `Daily sales - ${dateStr}`,
      synced: true,
      createdAt: date.toISOString()
    });
  }
  
  return revenues.reverse();
};

// Generate 30 days of demo expenses
export const generateDemoExpenses = (): Expense[] => {
  const expenses: Expense[] = [];
  const today = new Date();
  
  const expenseTemplates = [
    { supplier: 'sup_001', category: 'Food & Ingredients', baseAmount: 35000, frequency: 3 },
    { supplier: 'sup_002', category: 'Food & Ingredients', baseAmount: 12000, frequency: 2 },
    { supplier: 'sup_003', category: 'Packaging', baseAmount: 15000, frequency: 4 },
    { supplier: 'sup_004', category: 'Utilities', baseAmount: 28000, frequency: 10 },
    { supplier: 'sup_005', category: 'Transportation', baseAmount: 4500, frequency: 2 }
  ];
  
  let expenseId = 0;
  
  for (let day = 0; day < 30; day++) {
    const date = new Date(today);
    date.setDate(date.getDate() - day);
    const dateStr = date.toISOString().split('T')[0];
    
    expenseTemplates.forEach(template => {
      if (day % template.frequency === 0) {
        const supplier = DEMO_SUPPLIERS.find(s => s.id === template.supplier);
        const variation = 0.85 + Math.random() * 0.3;
        const amount = Math.round(template.baseAmount * variation);
        
        expenses.push({
          id: `exp_${expenseId.toString().padStart(3, '0')}`,
          businessId: 'biz_001',
          amount,
          category: template.category,
          supplier: supplier?.name || 'Unknown',
          supplierId: template.supplier,
          date: dateStr,
          reference: `TXN${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          momoCode: day % 2 === 0 ? `MM${Math.random().toString(36).substr(2, 8).toUpperCase()}` : undefined,
          synced: true,
          createdAt: date.toISOString()
        });
        
        expenseId++;
      }
    });
  }
  
  return expenses.reverse();
};

// Demo MoMo OCR Results
export const DEMO_MOMO_SCREENSHOTS = [
  {
    filename: 'momo_screenshot_1.jpg',
    ocrResult: {
      amount: 35000,
      sender: 'Fresh Meat Suppliers Ltd',
      senderPhone: '+250788234567',
      date: '2024-11-19',
      reference: 'MM2KL9X7P4',
      suggestedCategory: 'Food & Ingredients',
      confidence: 0.95,
      rawText: 'You received RWF 35,000 from Fresh Meat Suppliers Ltd (+250788234567) on 19/11/2024. Reference: MM2KL9X7P4. Your balance is RWF 245,000.'
    }
  },
  {
    filename: 'momo_screenshot_2.jpg',
    ocrResult: {
      amount: 12500,
      sender: 'Green Valley Vegetables',
      senderPhone: '+250788345678',
      date: '2024-11-18',
      reference: 'MM3NK8T2M9',
      suggestedCategory: 'Food & Ingredients',
      confidence: 0.92,
      rawText: 'You paid RWF 12,500 to Green Valley Vegetables (+250788345678) on 18/11/2024. Reference: MM3NK8T2M9. Your balance is RWF 210,000.'
    }
  }
];

// Demo Insights
export const DEMO_INSIGHTS: Insight[] = [
  {
    id: 'ins_001',
    businessId: 'biz_001',
    type: 'pricing',
    title: 'Increase Chicken Plate Price',
    description: 'Your chicken plate is priced 15% below market average. Competitors charge RWF 3,500-4,000. Raising to RWF 3,800 could boost monthly revenue significantly.',
    estimatedImpact: 80000,
    priority: 'high',
    actionSteps: [
      'Survey 3 nearby restaurants for current chicken plate prices',
      'Test new price (RWF 3,800) for 2 weeks',
      'Monitor customer feedback and sales volume',
      'Adjust based on results'
    ],
    createdAt: '2024-11-19T08:00:00Z'
  },
  {
    id: 'ins_002',
    businessId: 'biz_001',
    type: 'supplier',
    title: 'Switch to Nyarugenge Butchery',
    description: 'Fresh Meat Suppliers charges 12% above market rate. Nyarugenge Butchery offers same quality at lower prices with bulk discounts.',
    estimatedImpact: 45000,
    priority: 'high',
    actionSteps: [
      'Contact Nyarugenge Butchery for price quote',
      'Order trial batch to verify quality',
      'Negotiate monthly bulk pricing',
      'Gradually transition if quality matches'
    ],
    createdAt: '2024-11-19T08:00:00Z'
  },
  {
    id: 'ins_003',
    businessId: 'biz_001',
    type: 'cost-reduction',
    title: 'Bulk Purchase Packaging Materials',
    description: 'You buy packaging weekly. Switching to monthly bulk orders from Bulk Packaging Warehouse saves 15% and reduces delivery costs.',
    estimatedImpact: 18000,
    priority: 'medium',
    actionSteps: [
      'Calculate average monthly packaging needs',
      'Contact Bulk Packaging Warehouse for bulk quote',
      'Arrange storage space for monthly stock',
      'Place first bulk order'
    ],
    createdAt: '2024-11-19T08:00:00Z'
  },
  {
    id: 'ins_004',
    businessId: 'biz_001',
    type: 'marketing',
    title: 'Launch Weekend Special Menu',
    description: 'Weekend sales are 60% higher. A special weekend menu with premium items could capture more high-value customers.',
    estimatedImpact: 95000,
    priority: 'medium',
    actionSteps: [
      'Design 3-4 premium weekend dishes',
      'Create simple social media campaign',
      'Offer 10% early-bird discount (before 1 PM)',
      'Track weekend customer count and average spend'
    ],
    createdAt: '2024-11-18T08:00:00Z'
  }
];

// Export convenience function to get all demo data
export const getAllDemoData = () => ({
  business: DEMO_BUSINESS,
  suppliers: DEMO_SUPPLIERS,
  revenues: generateDemoRevenue(),
  expenses: generateDemoExpenses(),
  insights: DEMO_INSIGHTS,
  momoScreenshots: DEMO_MOMO_SCREENSHOTS
});