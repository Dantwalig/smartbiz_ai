
export interface SupplierIdentifier {
  id: string;
  businessId: string;
  supplierName: string;
  phoneNumbers: string[];
  momoCodes: string[];
  keywords: string[];
  category: string;
  active: boolean;
  addedDate: string;
  notes?: string;
}

export interface SupplierMatchResult {
  matched: boolean;
  supplierId?: string;
  supplierName?: string;
  matchedBy: 'phone' | 'code' | 'keyword' | 'none';
  confidence: number;
}