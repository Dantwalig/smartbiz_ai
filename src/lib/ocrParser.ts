import { OCRResult } from '@/types';

/**
 * MTN MoMo message patterns in Rwanda
 * Examples:
 * - "You received RWF 35,000 from John Doe (+250788123456) on 19/11/2024. Reference: MM2KL9X7P4"
 * - "You paid RWF 12,500 to ABC Shop (+250788234567). Ref: MM3NK8T2M9. Balance: RWF 210,000"
 * - "Transfer of RWF 50000 from +250788345678 successful. Code: MM4PL7N3K2"
 */

interface MoMoPattern {
  type: 'received' | 'paid' | 'transfer';
  regex: RegExp;
  extractFields: (match: RegExpMatchArray) => Partial<OCRResult>;
}

// Common regex patterns
const AMOUNT_PATTERN = /RWF?\s*([0-9,]+(?:\.[0-9]{2})?)/i;
const PHONE_PATTERN = /\+?(250)?[- ]?7[0-9]{8}/g;
const DATE_PATTERN = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/;
const REFERENCE_PATTERN = /(?:ref(?:erence)?|code|txn)[:\s]+([A-Z0-9]{6,12})/i;

const MOMO_PATTERNS: MoMoPattern[] = [
  {
    type: 'received',
    regex: /you\s+received\s+RWF?\s*([0-9,]+)\s+from\s+([^(]+)\s*\(([+0-9\s-]+)\)/i,
    extractFields: (match) => ({
      amount: parseAmount(match[1]),
      sender: match[2].trim(),
      senderPhone: cleanPhone(match[3])
    })
  },
  {
    type: 'paid',
    regex: /you\s+paid\s+RWF?\s*([0-9,]+)\s+to\s+([^(]+)\s*\(([+0-9\s-]+)\)/i,
    extractFields: (match) => ({
      amount: parseAmount(match[1]),
      sender: match[2].trim(),
      senderPhone: cleanPhone(match[3])
    })
  },
  {
    type: 'transfer',
    regex: /transfer\s+of\s+RWF?\s*([0-9,]+)\s+(?:from|to)\s+([+0-9\s-]+)/i,
    extractFields: (match) => ({
      amount: parseAmount(match[1]),
      senderPhone: cleanPhone(match[2]),
      sender: cleanPhone(match[2])
    })
  }
];

/**
 * Parse amount from string (handles commas and decimals)
 */
function parseAmount(amountStr: string): number {
  const cleaned = amountStr.replace(/,/g, '').replace(/[^\d.]/g, '');
  return parseFloat(cleaned) || 0;
}

/**
 * Clean and format phone number
 */
function cleanPhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('250')) return '+' + cleaned;
  if (cleaned.startsWith('7')) return '+250' + cleaned;
  return cleaned;
}

/**
 * Extract date from text
 */
function extractDate(text: string): string {
  const match = text.match(DATE_PATTERN);
  if (!match) return new Date().toISOString().split('T')[0];
  
  const [_, day, month, year] = match;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/**
 * Extract reference code
 */
function extractReference(text: string): string {
  const match = text.match(REFERENCE_PATTERN);
  if (match) return match[1];
  
  // Fallback: look for any uppercase alphanumeric sequence
  const fallback = text.match(/\b[A-Z0-9]{6,12}\b/);
  return fallback ? fallback[0] : `REF${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Suggest expense category based on sender name and amount
 */
function suggestCategory(sender: string, amount: number): string {
  const senderLower = sender.toLowerCase();
  
  if (senderLower.includes('meat') || senderLower.includes('butcher')) {
    return 'Food & Ingredients';
  }
  if (senderLower.includes('vegetable') || senderLower.includes('market')) {
    return 'Food & Ingredients';
  }
  if (senderLower.includes('packaging') || senderLower.includes('container')) {
    return 'Packaging';
  }
  if (senderLower.includes('transport') || senderLower.includes('delivery')) {
    return 'Transportation';
  }
  if (senderLower.includes('utility') || senderLower.includes('electric') || senderLower.includes('water')) {
    return 'Utilities';
  }
  if (senderLower.includes('rent') || senderLower.includes('landlord')) {
    return 'Rent';
  }
  if (amount > 50000) {
    return 'Supplies'; // Large amounts likely supplies
  }
  
  return 'Other';
}

/**
 * Calculate confidence score based on extracted fields
 */
function calculateConfidence(result: Partial<OCRResult>): number {
  let confidence = 0.5; // Base confidence
  
  if (result.amount && result.amount > 0) confidence += 0.2;
  if (result.sender && result.sender.length > 3) confidence += 0.15;
  if (result.senderPhone && result.senderPhone.startsWith('+250')) confidence += 0.1;
  if (result.reference && result.reference.length >= 6) confidence += 0.05;
  
  return Math.min(confidence, 1.0);
}

/**
 * Main OCR parsing function
 * Simulates OCR + parsing of MoMo screenshots
 */
export function parseMoMoText(rawText: string): OCRResult {
  const normalizedText = rawText.trim();
  
  // Try each pattern
  let extractedData: Partial<OCRResult> = {};
  
  for (const pattern of MOMO_PATTERNS) {
    const match = normalizedText.match(pattern.regex);
    if (match) {
      extractedData = pattern.extractFields(match);
      break;
    }
  }
  
  // Fallback to basic extraction if no pattern matched
  if (!extractedData.amount) {
    const amountMatch = normalizedText.match(AMOUNT_PATTERN);
    if (amountMatch) extractedData.amount = parseAmount(amountMatch[1]);
  }
  
  // Extract remaining fields
  const date = extractDate(normalizedText);
  const reference = extractReference(normalizedText);
  const sender = extractedData.sender || 'Unknown Sender';
  const amount = extractedData.amount || 0;
  const suggestedCategory = suggestCategory(sender, amount);
  
  const result: OCRResult = {
    amount,
    sender,
    senderPhone: extractedData.senderPhone,
    date,
    reference,
    suggestedCategory,
    confidence: 0,
    rawText: normalizedText
  };
  
  result.confidence = calculateConfidence(result);
  
  return result;
}

/**
 * Parse MoMo code (short format)
 * Format: MM + alphanumeric code
 */
export function parseMoMoCode(code: string): Partial<OCRResult> {
  const cleaned = code.trim().toUpperCase();
  
  if (!cleaned.startsWith('MM') && !cleaned.match(/^[A-Z0-9]{6,12}$/)) {
    throw new Error('Invalid MoMo code format');
  }
  
  return {
    reference: cleaned,
    date: new Date().toISOString().split('T')[0],
    confidence: 0.6 // Lower confidence for codes without context
  };
}

/**
 * Mock OCR function (simulates image-to-text)
 * In production, this would call Tesseract.js or cloud OCR API
 */
export async function mockOCRFromImage(imageBase64: string): Promise<string> {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Return mock extracted text
  const mockTexts = [
    'You received RWF 35,000 from Fresh Meat Suppliers Ltd (+250788234567) on 19/11/2024. Reference: MM2KL9X7P4. Your balance is RWF 245,000.',
    'You paid RWF 12,500 to Green Valley Vegetables (+250788345678) on 18/11/2024. Reference: MM3NK8T2M9. Balance: RWF 210,000.',
    'Transfer of RWF 8,500 from +250788456789 successful. Code: MM5TY3NK7L. Date: 17/11/2024.',
    'You received RWF 22,000 from Kigali Packaging Co (+250788567890). Ref: MM6PL8NK2M. 16/11/2024.'
  ];
  
  return mockTexts[Math.floor(Math.random() * mockTexts.length)];
}

/**
 * Full OCR pipeline: Image -> Text -> Parsed Result
 */
export async function processOCRImage(imageBase64: string): Promise<OCRResult> {
  // Step 1: OCR (image to text)
  const rawText = await mockOCRFromImage(imageBase64);
  
  // Step 2: Parse text
  const result = parseMoMoText(rawText);
  
  return result;
}

/**
 * Validate OCR result before saving
 */
export function validateOCRResult(result: OCRResult): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!result.amount || result.amount <= 0) {
    errors.push('Invalid or missing amount');
  }
  
  if (!result.sender || result.sender === 'Unknown Sender') {
    errors.push('Sender name not identified');
  }
  
  if (result.confidence < 0.5) {
    errors.push('Low confidence score - please verify details');
  }
  
  if (!result.date) {
    errors.push('Missing transaction date');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Example usage:
 * 
 * const rawText = "You received RWF 35,000 from Fresh Meat Suppliers Ltd (+250788234567) on 19/11/2024. Reference: MM2KL9X7P4";
 * const result = parseMoMoText(rawText);
 * console.log(result);
 * // {
 * //   amount: 35000,
 * //   sender: "Fresh Meat Suppliers Ltd",
 * //   senderPhone: "+250788234567",
 * //   date: "2024-11-19",
 * //   reference: "MM2KL9X7P4",
 * //   suggestedCategory: "Food & Ingredients",
 * //   confidence: 0.95
 * // }
 */