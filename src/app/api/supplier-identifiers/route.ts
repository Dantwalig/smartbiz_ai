import { NextRequest, NextResponse } from 'next/server';

// Define TypeScript interface for supplier identifiers
interface SupplierIdentifier {
  id: string;
  businessId: string;
  supplierName: string;
  phoneNumbers: string[];
  momoCodes: string[];
  keywords: string[];
  category: string;
  active: boolean;
  addedDate: string;
  notes?: string; // Optional notes field
}

// Mock database (in production, use PostgreSQL)
let supplierIdentifiers: SupplierIdentifier[] = [
  {
    id: 'si_001',
    businessId: 'biz_001',
    supplierName: 'Fresh Meat Suppliers Ltd',
    phoneNumbers: ['+250788234567', '+250788234568'],
    momoCodes: ['MM2KL9X7P4', 'MM8NK3L2P9'],
    keywords: ['fresh meat', 'butcher', 'beef', 'chicken'],
    category: 'Food & Ingredients',
    active: true,
    addedDate: '2024-01-15T10:00:00Z'
  },
  {
    id: 'si_002',
    businessId: 'biz_001',
    supplierName: 'Green Valley Vegetables',
    phoneNumbers: ['+250788345678'],
    momoCodes: ['MM3NK8T2M9'],
    keywords: ['vegetables', 'green valley', 'produce'],
    category: 'Food & Ingredients',
    active: true,
    addedDate: '2024-01-20T10:00:00Z'
  },
  {
    id: 'si_003',
    businessId: 'biz_001',
    supplierName: 'Kigali Packaging Co',
    phoneNumbers: ['+250788456789'],
    momoCodes: [],
    keywords: ['packaging', 'containers', 'boxes'],
    category: 'Packaging',
    active: true,
    addedDate: '2024-02-01T10:00:00Z'
  }
];

/**
 * GET - Fetch all supplier identifiers
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId') || 'biz_001';
    
    const suppliers = supplierIdentifiers.filter(
      s => s.businessId === businessId && s.active
    );
    
    return NextResponse.json(suppliers);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch suppliers' },
      { status: 500 }
    );
  }
}

/**
 * POST - Create new supplier identifier
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newSupplier: SupplierIdentifier = {
      id: `si_${Date.now()}`,
      businessId: body.businessId || 'biz_001',
      supplierName: body.supplierName,
      phoneNumbers: body.phoneNumbers || [],
      momoCodes: body.momoCodes || [],
      keywords: body.keywords || [],
      category: body.category,
      active: true,
      addedDate: new Date().toISOString(),
      notes: body.notes
    };
    
    // In production: Insert into database
    supplierIdentifiers.push(newSupplier);
    
    return NextResponse.json({ success: true, supplier: newSupplier });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create supplier' },
      { status: 500 }
    );
  }
}

/**
 * PUT - Update supplier identifier
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 });
    }
    
    const index = supplierIdentifiers.findIndex(s => s.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }
    
    supplierIdentifiers[index] = {
      ...supplierIdentifiers[index],
      supplierName: body.supplierName,
      phoneNumbers: body.phoneNumbers || [],
      momoCodes: body.momoCodes || [],
      keywords: body.keywords || [],
      category: body.category,
      notes: body.notes
    };
    
    return NextResponse.json({ success: true, supplier: supplierIdentifiers[index] });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update supplier' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Delete supplier identifier
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 });
    }
    
    const index = supplierIdentifiers.findIndex(s => s.id === id);
    
    if (index === -1) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }
    
    // Soft delete
    supplierIdentifiers[index].active = false;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete supplier' },
      { status: 500 }
    );
  }
}