// ============================================================================
// MOMO STATEMENT PARSER - src/lib/statementParser.ts
// ============================================================================

import { OCRResult } from '@/types';
import { parseMoMoText } from './ocrParser';

export interface ParsedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  reference: string;
  counterparty?: string;
  counterpartyPhone?: string;
  isBusinessExpense: boolean;
}

export interface StatementParseResult {
  transactions: ParsedTransaction[];
  totalTransactions: number;
  businessExpenses: ParsedTransaction[];
  personalTransactions: ParsedTransaction[];
  dateRange: { from: string; to: string };
}

/**
 * Parse CSV MoMo statement
 * Expected format: Date, Description, Debit, Credit, Balance, Reference
 */
export function parseCSVStatement(csvText: string, knownSuppliers: string[]): StatementParseResult {
  const lines = csvText.split('\n').filter(line => line.trim());
  const transactions: ParsedTransaction[] = [];
  
  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const columns = line.split(',').map(col => col.trim().replace(/['"]/g, ''));
    
    if (columns.length < 5) continue;
    
    const [dateStr, description, debitStr, creditStr, balance, reference = ''] = columns;
    
    // Parse amounts
    const debit = parseFloat(debitStr.replace(/[^0-9.]/g, '')) || 0;
    const credit = parseFloat(creditStr.replace(/[^0-9.]/g, '')) || 0;
    const amount = debit > 0 ? debit : credit;
    const type: 'debit' | 'credit' = debit > 0 ? 'debit' : 'credit';
    
    // Extract phone number from description
    const phoneMatch = description.match(/\+?250\d{9}|\d{10}/);
    const counterpartyPhone = phoneMatch ? phoneMatch[0] : undefined;
    
    // Extract counterparty name
    let counterparty = description
      .replace(/\+?250\d{9}|\d{10}/g, '')
      .replace(/paid to|received from|transfer to|transfer from/gi, '')
      .trim();
    
    // Check if this is a business expense
    const isBusinessExpense = checkIfBusinessExpense(
      description,
      counterparty,
      counterpartyPhone,
      knownSuppliers
    );
    
    transactions.push({
      date: parseDate(dateStr),
      description,
      amount,
      type,
      reference: reference || `TXN${Date.now()}`,
      counterparty,
      counterpartyPhone,
      isBusinessExpense
    });
  }
  
  return categorizeTransactions(transactions);
}

/**
 * Parse PDF MoMo statement (extracted text)
 * Uses regex patterns to extract transaction data
 */
export function parsePDFStatement(pdfText: string, knownSuppliers: string[]): StatementParseResult {
  const transactions: ParsedTransaction[] = [];
  
  // Common PDF statement patterns
  const patterns = [
    // Pattern 1: Date | Description | Amount | Type | Reference
    /(\d{2}\/\d{2}\/\d{4})\s+(.+?)\s+([\d,]+(?:\.\d{2})?)\s+(Debit|Credit)\s+([A-Z0-9]+)/gi,
    
    // Pattern 2: Date Description Amount Ref
    /(\d{2}-\d{2}-\d{4})\s+(.+?)\s+RWF\s*([\d,]+)\s+([A-Z0-9]{6,})/gi,
  ];
  
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(pdfText)) !== null) {
      const [_, dateStr, description, amountStr, typeOrRef, reference] = match;
      
      const amount = parseFloat(amountStr.replace(/,/g, ''));
      const type = typeOrRef.toLowerCase() === 'debit' ? 'debit' : 
                   typeOrRef.toLowerCase() === 'credit' ? 'credit' : 'debit';
      
      // Extract phone and counterparty
      const phoneMatch = description.match(/\+?250\d{9}|\d{10}/);
      const counterpartyPhone = phoneMatch ? phoneMatch[0] : undefined;
      
      let counterparty = description
        .replace(/\+?250\d{9}|\d{10}/g, '')
        .replace(/paid to|received from|transfer to|transfer from/gi, '')
        .trim();
      
      const isBusinessExpense = checkIfBusinessExpense(
        description,
        counterparty,
        counterpartyPhone,
        knownSuppliers
      );
      
      transactions.push({
        date: parseDate(dateStr),
        description,
        amount,
        type,
        reference: reference || typeOrRef,
        counterparty,
        counterpartyPhone,
        isBusinessExpense
      });
    }
  }
  
  return categorizeTransactions(transactions);
}

/**
 * Check if transaction is a business expense based on known suppliers
 */
function checkIfBusinessExpense(
  description: string,
  counterparty: string,
  phone: string | undefined,
  knownSuppliers: string[]
): boolean {
  const lowerDesc = description.toLowerCase();
  const lowerCounterparty = counterparty.toLowerCase();
  
  // Check against known supplier names
  for (const supplier of knownSuppliers) {
    const supplierLower = supplier.toLowerCase();
    if (lowerDesc.includes(supplierLower) || lowerCounterparty.includes(supplierLower)) {
      return true;
    }
  }
  
  // Check against known phone numbers (if provided as supplier identifiers)
  if (phone) {
    const normalizedPhone = phone.replace(/[\s\-+]/g, '');
    for (const supplier of knownSuppliers) {
      const supplierNormalized = supplier.replace(/[\s\-+]/g, '');
      if (supplierNormalized === normalizedPhone) {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Parse date from various formats
 */
function parseDate(dateStr: string): string {
  // Try DD/MM/YYYY
  let match = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  
  // Try DD-MM-YYYY
  match = dateStr.match(/(\d{2})-(\d{2})-(\d{4})/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  
  // Try YYYY-MM-DD (already correct)
  if (dateStr.match(/\d{4}-\d{2}-\d{2}/)) {
    return dateStr;
  }
  
  return new Date().toISOString().split('T')[0];
}

/**
 * Categorize and summarize transactions
 */
function categorizeTransactions(transactions: ParsedTransaction[]): StatementParseResult {
  const businessExpenses = transactions.filter(t => t.isBusinessExpense && t.type === 'debit');
  const personalTransactions = transactions.filter(t => !t.isBusinessExpense);
  
  // Find date range
  const dates = transactions.map(t => t.date).sort();
  const dateRange = {
    from: dates[0] || '',
    to: dates[dates.length - 1] || ''
  };
  
  return {
    transactions,
    totalTransactions: transactions.length,
    businessExpenses,
    personalTransactions,
    dateRange
  };
}

/**
 * Convert parsed transactions to Expense records
 */
export function convertToExpenses(
  transactions: ParsedTransaction[],
  businessId: string,
  categoryMapping: Record<string, string> = {}
): Array<{
  amount: number;
  supplier: string;
  category: string;
  date: string;
  reference: string;
  momoCode?: string;
}> {
  return transactions
    .filter(t => t.isBusinessExpense && t.type === 'debit')
    .map(t => ({
      amount: t.amount,
      supplier: t.counterparty || 'Unknown Supplier',
      category: categoryMapping[t.counterparty || ''] || 'Other',
      date: t.date,
      reference: t.reference,
      momoCode: t.reference
    }));
}

/**
 * Example CSV format:
 * 
 * Date,Description,Debit,Credit,Balance,Reference
 * 19/11/2024,Paid to Fresh Meat Suppliers +250788234567,35000,0,245000,MM2KL9X7P4
 * 18/11/2024,Paid to Green Valley Vegetables +250788345678,12500,0,282500,MM3NK8T2M9
 * 18/11/2024,Received from Customer,0,50000,295000,MM4PL3K8N2
 */

/**
 * Example usage:
 * 
 * const knownSuppliers = [
 *   'Fresh Meat Suppliers',
 *   '+250788234567',
 *   'Green Valley Vegetables',
 *   '+250788345678'
 * ];
 * 
 * const result = parseCSVStatement(csvContent, knownSuppliers);
 * console.log(`Found ${result.businessExpenses.length} business expenses`);
 * console.log(`Found ${result.personalTransactions.length} personal transactions`);
 */