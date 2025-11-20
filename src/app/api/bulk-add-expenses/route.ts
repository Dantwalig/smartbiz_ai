import { NextRequest, NextResponse } from 'next/server';
import { Expense } from '@/types';

/**
 * POST - Bulk add expenses from statement import
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { expenses } = body;
    
    if (!Array.isArray(expenses) || expenses.length === 0) {
      return NextResponse.json(
        { error: 'Invalid expenses array' },
        { status: 400 }
      );
    }
    
    const savedExpenses: Expense[] = [];
    
    for (const exp of expenses) {
      const expense: Expense = {
        id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        businessId: 'biz_001',
        amount: exp.amount,
        category: exp.category || categorizeExpense(exp.counterparty, exp.amount),
        supplier: exp.counterparty || 'Unknown Supplier',
        supplierId: undefined,
        date: exp.date,
        reference: exp.reference,
        momoCode: exp.reference,
        description: exp.description,
        synced: true,
        createdAt: new Date().toISOString()
      };
      
      // In production: Insert into database
      // await db.expenses.create(expense);
      
      savedExpenses.push(expense);
    }
    
    return NextResponse.json({
      success: true,
      count: savedExpenses.length,
      expenses: savedExpenses
    });
  } catch (error) {
    console.error('Bulk add expenses error:', error);
    return NextResponse.json(
      { error: 'Failed to save expenses' },
      { status: 500 }
    );
  }
}

/**
 * Helper function to categorize expense based on supplier name and amount
 */
function categorizeExpense(supplier: string, amount: number): string {
  const supplierLower = supplier.toLowerCase();
  
  if (supplierLower.includes('meat') || supplierLower.includes('butcher')) {
    return 'Food & Ingredients';
  }
  if (supplierLower.includes('vegetable') || supplierLower.includes('market')) {
    return 'Food & Ingredients';
  }
  if (supplierLower.includes('packaging')) {
    return 'Packaging';
  }
  if (supplierLower.includes('transport') || supplierLower.includes('delivery')) {
    return 'Transportation';
  }
  if (supplierLower.includes('utility') || supplierLower.includes('electric') || supplierLower.includes('water')) {
    return 'Utilities';
  }
  if (supplierLower.includes('rent') || supplierLower.includes('landlord')) {
    return 'Rent';
  }
  if (amount > 50000) {
    return 'Supplies';
  }
  
  return 'Other';
}

/**
 * Example request body:
 * {
 *   "expenses": [
 *     {
 *       "amount": 35000,
 *       "counterparty": "Fresh Meat Suppliers",
 *       "counterpartyPhone": "+250788234567",
 *       "date": "2024-11-19",
 *       "reference": "MM2KL9X7P4",
 *       "description": "Paid to Fresh Meat Suppliers"
 *     }
 *   ]
 * }
 */