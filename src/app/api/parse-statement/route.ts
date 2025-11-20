import { NextRequest, NextResponse } from 'next/server';
import { parseCSVStatement, parsePDFStatement } from '@/lib/statementParser';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Get known suppliers from database (mock for now)
    const knownSuppliers = await getKnownSuppliers();
    
    const fileExtension = file.name.toLowerCase().slice(-4);
    let result;

    if (fileExtension === '.csv' || file.type === 'text/csv') {
      // Parse CSV
      const csvText = await file.text();
      result = parseCSVStatement(csvText, knownSuppliers);
    } else if (fileExtension === '.pdf' || file.type === 'application/pdf') {
      // Parse PDF (requires text extraction)
      const pdfText = await extractPDFText(file);
      result = parsePDFStatement(pdfText, knownSuppliers);
    } else {
      return NextResponse.json({ error: 'Unsupported file format' }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Statement parsing error:', error);
    return NextResponse.json(
      { error: 'Failed to parse statement' },
      { status: 500 }
    );
  }
}

/**
 * Get known suppliers from database
 * In production: fetch from database
 */
async function getKnownSuppliers(): Promise<string[]> {
  // Mock implementation - in production, query from database
  return [
    'Fresh Meat Suppliers',
    'Fresh Meat Suppliers Ltd',
    '+250788234567',
    '+250788234568',
    'Green Valley Vegetables',
    'Green Valley',
    '+250788345678',
    'Kigali Packaging',
    'Kigali Packaging Co',
    '+250788456789',
    'fresh meat',
    'butcher',
    'vegetables',
    'packaging'
  ];
}

/**
 * Extract text from PDF file
 * In production: use pdf-parse or similar library
 */
async function extractPDFText(file: File): Promise<string> {
  // Mock implementation - in production, use actual PDF parsing
  // For hackathon demo, return sample PDF text
  return `
MTN Mobile Money Statement
Account: +250788123456
Period: 01/11/2024 - 19/11/2024

Date       Description                          Debit    Credit   Balance   Reference
19/11/2024 Paid to Fresh Meat Suppliers         35,000   0        245,000   MM2KL9X7P4
18/11/2024 Paid to Green Valley Vegetables      12,500   0        280,000   MM3NK8T2M9
18/11/2024 Received from Customer               0        50,000   292,500   MM4PL3K8N2
17/11/2024 Paid to Kigali Packaging Co          15,000   0        242,500   MM5TY3NK7L
16/11/2024 Airtime Purchase                     2,000    0        257,500   MM6PL8NK2M
15/11/2024 Paid to City Utilities               28,000   0        259,500   MM7NK2PL9K
  `;
}