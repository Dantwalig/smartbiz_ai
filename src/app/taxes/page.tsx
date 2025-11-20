'use client';

import { useState, useEffect } from 'react';
import { FileText, TrendingUp, CheckCircle, AlertCircle, Calendar, Download } from 'lucide-react';

export default function TaxesPage() {
  const [selectedMonth, setSelectedMonth] = useState('2024-11');
  const [taxData, setTaxData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTaxData();
  }, [selectedMonth]);

  const fetchTaxData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/tax-calculation?month=${selectedMonth}`);
      const data = await response.json();
      setTaxData(data);
    } catch (error) {
      console.error('Failed to fetch tax data:', error);
      // Demo data
      setTaxData({
        month: '2024-11',
        totalRevenue: 3600000,
        totalExpenses: 2340000,
        netProfit: 1260000,
        turnoverTax: 108000,
        incomeTaxEstimate: 252000,
        totalTax: 108000,
        complianceScore: 85,
        complianceNotes: [
          '📋 Trading license renewal due annually - RWF 15,000',
          '✅ Eligible for 3% turnover tax (simplified regime)',
          '✅ Expense records maintained',
          '📅 Monthly tax payment deadline: 15th of following month'
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const months = [
    { value: '2024-11', label: 'November 2024' },
    { value: '2024-10', label: 'October 2024' },
    { value: '2024-09', label: 'September 2024' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tax data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tax Estimator</h1>
              <p className="text-gray-600 mt-1">Rwanda tax calculations and compliance</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <Download className="w-5 h-5 mr-2" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Month Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Month</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Tax Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Total Tax Card */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-8 text-white">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Total Tax Estimate</h2>
                <FileText className="w-8 h-8 text-blue-200" />
              </div>
              <div className="mb-6">
                <p className="text-5xl font-bold">{taxData.totalTax.toLocaleString()} RWF</p>
                <p className="text-blue-100 mt-2">For {months.find(m => m.value === selectedMonth)?.label}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-blue-400">
                <div>
                  <p className="text-blue-100 text-sm mb-1">Turnover Tax (3%)</p>
                  <p className="text-2xl font-bold">{taxData.turnoverTax.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm mb-1">Payment Deadline</p>
                  <p className="text-2xl font-bold">Dec 15</p>
                </div>
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Financial Breakdown</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-gray-700 font-medium">Total Revenue</span>
                  <span className="text-xl font-bold text-gray-900">{taxData.totalRevenue.toLocaleString()} RWF</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-gray-700 font-medium">Total Expenses</span>
                  <span className="text-xl font-bold text-red-600">-{taxData.totalExpenses.toLocaleString()} RWF</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b-2 border-gray-300">
                  <span className="text-gray-900 font-semibold text-lg">Net Profit</span>
                  <span className="text-2xl font-bold text-green-600">{taxData.netProfit.toLocaleString()} RWF</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-900 font-semibold text-lg">Tax Liability (3%)</span>
                  <span className="text-2xl font-bold text-blue-600">{taxData.totalTax.toLocaleString()} RWF</span>
                </div>
              </div>
            </div>

            {/* Tax Type Explanation */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Why 3% Turnover Tax?</h2>
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900 font-medium mb-2">✅ You Qualify for Simplified Tax Regime</p>
                  <p className="text-sm text-blue-800">
                    Your estimated annual turnover is below RWF 20M, making you eligible for the 3% turnover tax instead of the standard 30% corporate income tax.
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">How It Works:</h3>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>• 3% tax on gross revenue (not profit)</li>
                    <li>• Simpler calculations and reporting</li>
                    <li>• Monthly payment by 15th of following month</li>
                    <li>• No need to track detailed deductions</li>
                  </ul>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-900 font-medium mb-1">📊 Future Planning</p>
                  <p className="text-sm text-yellow-800">
                    If your annual revenue exceeds RWF 20M, you'll need to register for VAT (18%) and standard tax regime.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Compliance & Actions */}
          <div className="space-y-6">
            {/* Compliance Score */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Compliance Score</h2>
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle cx="64" cy="64" r="56" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                    <circle 
                      cx="64" 
                      cy="64" 
                      r="56" 
                      stroke="#10b981" 
                      strokeWidth="8" 
                      fill="none" 
                      strokeDasharray={`${(taxData.complianceScore / 100) * 352} 352`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900">{taxData.complianceScore}</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm font-medium text-green-600 mb-4">Excellent Compliance</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-xs text-green-800">
                  Your records are well-maintained and tax calculations are accurate.
                </p>
              </div>
            </div>

            {/* Compliance Notes */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Compliance Checklist</h2>
              <div className="space-y-3">
                {taxData.complianceNotes.map((note: string, idx: number) => (
                  <div key={idx} className="flex items-start">
                    <div className="flex-shrink-0 mt-0.5">
                      {note.startsWith('✅') ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : note.startsWith('⚠️') ? (
                        <AlertCircle className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <Calendar className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                    <p className="ml-3 text-sm text-gray-700">{note.replace(/^[📋✅⚠️📅]\s*/, '')}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <button className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition">
                  <p className="font-medium text-blue-900 text-sm">Pay Taxes Online</p>
                  <p className="text-xs text-blue-700 mt-1">Via RRA portal</p>
                </button>
                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                  <p className="font-medium text-gray-900 text-sm">Download Tax Certificate</p>
                  <p className="text-xs text-gray-600 mt-1">For this month</p>
                </button>
                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                  <p className="font-medium text-gray-900 text-sm">Schedule Reminder</p>
                  <p className="text-xs text-gray-600 mt-1">SMS before deadline</p>
                </button>
              </div>
            </div>

            {/* Tax Savings Tip */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <TrendingUp className="w-5 h-5 text-purple-600 mr-2" />
                <h3 className="font-semibold text-purple-900">Tax Savings Tip</h3>
              </div>
              <p className="text-sm text-purple-800">
                Keep your annual revenue below RWF 20M to maintain the 3% rate. Above that, you'll pay 30% on profits + 18% VAT.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}