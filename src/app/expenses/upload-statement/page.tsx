'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Download, Filter } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UploadStatementPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [selectedTransactions, setSelectedTransactions] = useState<Set<number>>(new Set());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = ['text/csv', 'application/pdf', 'application/vnd.ms-excel'];
      const validExtensions = ['.csv', '.pdf'];
      const fileExtension = selectedFile.name.toLowerCase().slice(-4);
      
      if (validTypes.includes(selectedFile.type) || validExtensions.some(ext => fileExtension.endsWith(ext))) {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please upload a CSV or PDF file');
      }
    }
  };

  const handleProcessStatement = async () => {
    if (!file) return;

    setProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse-statement', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
        // Auto-select all business expenses
        const businessExpenseIndices = data.businessExpenses.map((_: any, idx: number) => idx);
        setSelectedTransactions(new Set(businessExpenseIndices));
      } else {
        setError(data.error || 'Failed to process statement');
      }
    } catch (err) {
      setError('An error occurred while processing the file');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveExpenses = async () => {
    if (!result) return;

    setProcessing(true);
    try {
      const expensesToSave = Array.from(selectedTransactions).map(idx => 
        result.businessExpenses[idx]
      );

      const response = await fetch('/api/bulk-add-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses: expensesToSave })
      });

      if (response.ok) {
        router.push('/expenses?success=bulk-import');
      } else {
        setError('Failed to save expenses');
      }
    } catch (err) {
      setError('An error occurred while saving');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const toggleTransaction = (idx: number) => {
    const newSelected = new Set(selectedTransactions);
    if (newSelected.has(idx)) {
      newSelected.delete(idx);
    } else {
      newSelected.add(idx);
    }
    setSelectedTransactions(newSelected);
  };

  const selectAll = (type: 'all' | 'none' | 'business') => {
    if (type === 'none') {
      setSelectedTransactions(new Set());
    } else if (type === 'all') {
      const allIndices = result.businessExpenses.map((_: any, idx: number) => idx);
      setSelectedTransactions(new Set(allIndices));
    } else if (type === 'business') {
      const businessIndices = result.businessExpenses
        .map((_: any, idx: number) => idx);
      setSelectedTransactions(new Set(businessIndices));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Upload MoMo Statement</h1>
          <p className="text-gray-600 mt-1">Import transactions from CSV or PDF statement</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result ? (
          <div className="bg-white rounded-lg shadow-lg p-8">
            {/* File Upload Area */}
            <div className="mb-6">
              {!file ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">Upload Statement File</p>
                  <p className="text-sm text-gray-600 mb-4">CSV or PDF format • Up to 10MB</p>
                  <label className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 cursor-pointer transition">
                    Choose File
                    <input
                      type="file"
                      accept=".csv,.pdf,application/pdf,text/csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <div className="border-2 border-blue-500 rounded-lg p-6 bg-blue-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="w-12 h-12 text-blue-600 mr-4" />
                      <div>
                        <p className="font-medium text-gray-900">{file.name}</p>
                        <p className="text-sm text-gray-600">{(file.size / 1024).toFixed(2)} KB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setFile(null)}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Process Button */}
            {file && (
              <button
                onClick={handleProcessStatement}
                disabled={processing}
                className="w-full bg-blue-600 text-white py-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition flex items-center justify-center"
              >
                {processing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing Statement...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" />
                    Process Statement
                  </>
                )}
              </button>
            )}

            {error && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">Error</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-4">How it works:</h3>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start">
                  <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center mr-3 shrink-0 font-bold">1</span>
                  <p>Download your MoMo statement from your mobile money app</p>
                </div>
                <div className="flex items-start">
                  <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center mr-3 shrink-0 font-bold">2</span>
                  <p>Upload the CSV or PDF file here</p>
                </div>
                <div className="flex items-start">
                  <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center mr-3 shrink-0 font-bold">3</span>
                  <p>SmartBiz AI will automatically identify business expenses based on your saved suppliers</p>
                </div>
                <div className="flex items-start">
                  <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center mr-3 shrink-0 font-bold">4</span>
                  <p>Review and select which transactions to import</p>
                </div>
              </div>

              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-900 font-medium mb-2">💡 Pro Tip</p>
                <p className="text-sm text-yellow-800">
                  Make sure you've added your suppliers in the{' '}
                  <a href="/suppliers/manage" className="underline font-medium">Supplier Management</a>{' '}
                  page first for better automatic matching!
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
                <p className="text-3xl font-bold text-gray-900">{result.totalTransactions}</p>
              </div>
              <div className="bg-green-50 rounded-lg shadow p-6 border border-green-200">
                <p className="text-sm text-green-800 mb-1">Business Expenses</p>
                <p className="text-3xl font-bold text-green-900">{result.businessExpenses.length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg shadow p-6">
                <p className="text-sm text-gray-600 mb-1">Personal Transactions</p>
                <p className="text-3xl font-bold text-gray-900">{result.personalTransactions.length}</p>
              </div>
              <div className="bg-blue-50 rounded-lg shadow p-6 border border-blue-200">
                <p className="text-sm text-blue-800 mb-1">Selected</p>
                <p className="text-3xl font-bold text-blue-900">{selectedTransactions.size}</p>
              </div>
            </div>

            {/* Date Range */}
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-600">
                Statement Period: <span className="font-medium text-gray-900">{result.dateRange.from}</span> to{' '}
                <span className="font-medium text-gray-900">{result.dateRange.to}</span>
              </p>
            </div>

            {/* Action Bar */}
            <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => selectAll('all')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition"
                >
                  Select All
                </button>
                <button
                  onClick={() => selectAll('business')}
                  className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg text-sm font-medium transition"
                >
                  Business Only
                </button>
                <button
                  onClick={() => selectAll('none')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition"
                >
                  Clear All
                </button>
              </div>
              <button
                onClick={handleSaveExpenses}
                disabled={selectedTransactions.size === 0 || processing}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition"
              >
                {processing ? 'Saving...' : `Import ${selectedTransactions.size} Expenses`}
              </button>
            </div>

            {/* Transactions Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <input type="checkbox" className="rounded" />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Supplier</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">Amount</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.businessExpenses.map((txn: any, idx: number) => (
                      <tr
                        key={idx}
                        className={`hover:bg-gray-50 ${selectedTransactions.has(idx) ? 'bg-blue-50' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedTransactions.has(idx)}
                            onChange={() => toggleTransaction(idx)}
                            className="rounded"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{txn.date}</td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">{txn.counterparty}</p>
                          {txn.counterpartyPhone && (
                            <p className="text-xs text-gray-500">{txn.counterpartyPhone}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{txn.description}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-right text-red-600">
                          {txn.amount.toLocaleString()} RWF
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            Business
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => setResult(null)}
                className="flex-1 px-6 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
              >
                Upload Another Statement
              </button>
              <button
                onClick={handleSaveExpenses}
                disabled={selectedTransactions.size === 0 || processing}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition"
              >
                Import {selectedTransactions.size} Expenses
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}