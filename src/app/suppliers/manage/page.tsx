'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Phone, Hash, Tag, CheckCircle, X } from 'lucide-react';

interface SupplierIdentifier {
  id: string;
  supplierName: string;
  phoneNumbers: string[];
  momoCodes: string[];
  keywords: string[];
  category: string;
  active: boolean;
}

export default function ManageSuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierIdentifier[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<SupplierIdentifier | null>(null);
  const [formData, setFormData] = useState({
    supplierName: '',
    phoneNumbers: '',
    momoCodes: '',
    keywords: '',
    category: 'Food & Ingredients'
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await fetch('/api/supplier-identifiers');
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      console.error('Failed to fetch suppliers:', error);
      // Demo data
      setSuppliers([
        {
          id: 'si_001',
          supplierName: 'Fresh Meat Suppliers Ltd',
          phoneNumbers: ['+250788234567', '+250788234568'],
          momoCodes: ['MM2KL9X7P4', 'MM8NK3L2P9'],
          keywords: ['fresh meat', 'butcher', 'beef', 'chicken'],
          category: 'Food & Ingredients',
          active: true
        },
        {
          id: 'si_002',
          supplierName: 'Green Valley Vegetables',
          phoneNumbers: ['+250788345678'],
          momoCodes: ['MM3NK8T2M9'],
          keywords: ['vegetables', 'green valley', 'produce'],
          category: 'Food & Ingredients',
          active: true
        },
        {
          id: 'si_003',
          supplierName: 'Kigali Packaging Co',
          phoneNumbers: ['+250788456789'],
          momoCodes: [],
          keywords: ['packaging', 'containers', 'boxes'],
          category: 'Packaging',
          active: true
        }
      ]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const supplierData = {
      supplierName: formData.supplierName,
      phoneNumbers: formData.phoneNumbers.split(',').map(p => p.trim()).filter(Boolean),
      momoCodes: formData.momoCodes.split(',').map(c => c.trim().toUpperCase()).filter(Boolean),
      keywords: formData.keywords.split(',').map(k => k.trim().toLowerCase()).filter(Boolean),
      category: formData.category,
      active: true
    };

    try {
      const url = editingSupplier 
        ? `/api/supplier-identifiers/${editingSupplier.id}`
        : '/api/supplier-identifiers';
      
      const response = await fetch(url, {
        method: editingSupplier ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierData)
      });

      if (response.ok) {
        fetchSuppliers();
        resetForm();
      }
    } catch (error) {
      console.error('Failed to save supplier:', error);
    }
  };

  const handleEdit = (supplier: SupplierIdentifier) => {
    setEditingSupplier(supplier);
    setFormData({
      supplierName: supplier.supplierName,
      phoneNumbers: supplier.phoneNumbers.join(', '),
      momoCodes: supplier.momoCodes.join(', '),
      keywords: supplier.keywords.join(', '),
      category: supplier.category
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this supplier identifier?')) return;

    try {
      await fetch(`/api/supplier-identifiers/${id}`, { method: 'DELETE' });
      fetchSuppliers();
    } catch (error) {
      console.error('Failed to delete supplier:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      supplierName: '',
      phoneNumbers: '',
      momoCodes: '',
      keywords: '',
      category: 'Food & Ingredients'
    });
    setEditingSupplier(null);
    setShowAddModal(false);
  };

  const categories = [
    'Food & Ingredients',
    'Utilities',
    'Rent',
    'Packaging',
    'Transportation',
    'Supplies',
    'Salaries',
    'Marketing',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Suppliers</h1>
              <p className="text-gray-600 mt-1">
                Add phone numbers and MoMo codes to automatically identify business expenses
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Supplier
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start">
            <CheckCircle className="w-6 h-6 text-blue-600 mr-3 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900 mb-2">How Supplier Matching Works</h3>
              <p className="text-sm text-blue-800 mb-3">
                When you upload a MoMo statement, SmartBiz AI automatically identifies business expenses by matching:
              </p>
              <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
                <li><strong>Phone Numbers:</strong> Transaction phone numbers are checked against your supplier list</li>
                <li><strong>MoMo Codes:</strong> Specific transaction codes you've saved for each supplier</li>
                <li><strong>Keywords:</strong> Supplier names or product descriptions found in transaction text</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Suppliers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suppliers.map((supplier) => (
            <div key={supplier.id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{supplier.supplierName}</h3>
                  <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {supplier.category}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(supplier)}
                    className="text-gray-600 hover:text-blue-600"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(supplier.id)}
                    className="text-gray-600 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Phone Numbers */}
              {supplier.phoneNumbers.length > 0 && (
                <div className="mb-3">
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <Phone className="w-4 h-4 mr-1" />
                    Phone Numbers
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {supplier.phoneNumbers.map((phone, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {phone}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* MoMo Codes */}
              {supplier.momoCodes.length > 0 && (
                <div className="mb-3">
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <Hash className="w-4 h-4 mr-1" />
                    MoMo Codes
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {supplier.momoCodes.map((code, idx) => (
                      <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded font-mono">
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Keywords */}
              {supplier.keywords.length > 0 && (
                <div>
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <Tag className="w-4 h-4 mr-1" />
                    Keywords
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {supplier.keywords.slice(0, 3).map((keyword, idx) => (
                      <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                        {keyword}
                      </span>
                    ))}
                    {supplier.keywords.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        +{supplier.keywords.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {suppliers.length === 0 && (
          <div className="text-center py-16">
            <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Suppliers Added Yet</h3>
            <p className="text-gray-600 mb-6">Add your first supplier to start automatic expense matching</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Your First Supplier
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
              </h2>
              <button onClick={resetForm} className="text-gray-600 hover:text-gray-900">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Supplier Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Supplier Name *
                </label>
                <input
                  type="text"
                  value={formData.supplierName}
                  onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                  placeholder="e.g., Fresh Meat Suppliers Ltd"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Phone Numbers */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Numbers
                </label>
                <input
                  type="text"
                  value={formData.phoneNumbers}
                  onChange={(e) => setFormData({ ...formData, phoneNumbers: e.target.value })}
                  placeholder="+250788123456, +250788234567"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-600 mt-1">Separate multiple phone numbers with commas</p>
              </div>

              {/* MoMo Codes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Known MoMo Transaction Codes
                </label>
                <input
                  type="text"
                  value={formData.momoCodes}
                  onChange={(e) => setFormData({ ...formData, momoCodes: e.target.value })}
                  placeholder="MM2KL9X7P4, MM8NK3L2P9"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
                <p className="text-xs text-gray-600 mt-1">Add specific transaction codes you've received from this supplier</p>
              </div>

              {/* Keywords */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keywords
                </label>
                <input
                  type="text"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="fresh meat, butcher, beef, chicken"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Keywords found in transaction descriptions (product names, alternative supplier names)
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition"
                >
                  {editingSupplier ? 'Update Supplier' : 'Add Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}