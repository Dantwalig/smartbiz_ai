'use client';

import { useState } from 'react';
import { Camera, Upload, Loader, CheckCircle, AlertCircle, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UploadExpensePage() {
  const router = useRouter();
  const [mode, setMode] = useState<'upload' | 'code'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [momoCode, setMomoCode] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleProcessUpload = async () => {
    if (!file) return;

    setProcessing(true);
    setError('');

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        
        const response = await fetch('/api/extract-expense', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64 })
        });

        const data = await response.json();
        
        if (response.ok) {
          setResult(data);
        } else {
          setError(data.error || 'Failed to process image');
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError('An error occurred while processing the image');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleProcessCode = async () => {
    if (!momoCode.trim()) return;

    setProcessing(true);
    setError('');

    try {
      const response = await fetch('/api/extract-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ momoCode: momoCode.trim() })
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to process MoMo code');
      }
    } catch (err) {
      setError('An error occurred while processing the code');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveExpense = async () => {
    if (!result) return;

    setProcessing(true);
    try {
      const response = await fetch('/api/add-expense-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: result.amount,
          supplier: result.sender,
          category: result.suggestedCategory,
          date: result.date,
          reference: result.reference,
          momoCode: result.reference
        })
      });

      if (response.ok) {
        router.push('/expenses?success=true');
      } else {
        setError('Failed to save expense');
      }
    } catch (err) {
      setError('An error occurred while saving');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview('');
    setMomoCode('');
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Extract MoMo Expense</h1>
          <p className="text-gray-600 mt-1">Upload a screenshot or enter a MoMo transaction code</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result ? (
          <div className="bg-white rounded-lg shadow-lg p-8">
            {/* Mode Toggle */}
            <div className="flex gap-2 mb-6 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setMode('upload')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition ${
                  mode === 'upload'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Upload className="w-5 h-5 inline mr-2" />
                Upload Screenshot
              </button>
              <button
                onClick={() => setMode('code')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition ${
                  mode === 'code'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Camera className="w-5 h-5 inline mr-2" />
                Enter Code
              </button>
            </div>

            {mode === 'upload' ? (
              <div>
                {!preview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition">
                    <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">Upload MoMo Screenshot</p>
                    <p className="text-sm text-gray-600 mb-4">PNG, JPG up to 10MB</p>
                    <label className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 cursor-pointer transition">
                      Choose File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="mb-4 relative">
                      <img src={preview} alt="Preview" className="w-full rounded-lg border border-gray-300" />
                      <button
                        onClick={reset}
                        className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"
                      >
                        <X className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                    <button
                      onClick={handleProcessUpload}
                      disabled={processing}
                      className="w-full bg-blue-600 text-white py-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition flex items-center justify-center"
                    >
                      {processing ? (
                        <>
                          <Loader className="w-5 h-5 mr-2 animate-spin" />
                          Processing Image...
                        </>
                      ) : (
                        <>
                          <Camera className="w-5 h-5 mr-2" />
                          Extract Expense Details
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    MoMo Transaction Code
                  </label>
                  <input
                    type="text"
                    value={momoCode}
                    onChange={(e) => setMomoCode(e.target.value.toUpperCase())}
                    placeholder="MM2KL9X7P4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-mono"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    Find this code in your MoMo transaction SMS or notification
                  </p>
                </div>
                <button
                  onClick={handleProcessCode}
                  disabled={processing || !momoCode.trim()}
                  className="w-full bg-blue-600 text-white py-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition flex items-center justify-center"
                >
                  {processing ? (
                    <>
                      <Loader className="w-5 h-5 mr-2 animate-spin" />
                      Processing Code...
                    </>
                  ) : (
                    'Extract Expense Details'
                  )}
                </button>
              </div>
            )}

            {error && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">Error</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Example Images */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-4">Example MoMo Messages:</p>
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 font-mono space-y-2">
                <p>"You received RWF 35,000 from Fresh Meat Suppliers (+250788234567) on 19/11/2024. Reference: MM2KL9X7P4"</p>
                <p>"You paid RWF 12,500 to Green Valley. Ref: MM3NK8T2M9"</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center mb-6">
              <CheckCircle className="w-12 h-12 text-green-500 mr-4" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Expense Extracted!</h2>
                <p className="text-gray-600">Review the details below before saving</p>
              </div>
            </div>

            {/* Confidence Score */}
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-blue-900">Extraction Confidence</span>
                <span className="text-2xl font-bold text-blue-600">{Math.round(result.confidence * 100)}%</span>
              </div>
              <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${result.confidence * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Extracted Details */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="number"
                  value={result.amount}
                  onChange={(e) => setResult({ ...result, amount: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-lg font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier/Sender</label>
                <input
                  type="text"
                  value={result.sender}
                  onChange={(e) => setResult({ ...result, sender: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={result.suggestedCategory}
                  onChange={(e) => setResult({ ...result, suggestedCategory: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option>Food & Ingredients</option>
                  <option>Utilities</option>
                  <option>Rent</option>
                  <option>Packaging</option>
                  <option>Transportation</option>
                  <option>Supplies</option>
                  <option>Salaries</option>
                  <option>Marketing</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={result.date}
                    onChange={(e) => setResult({ ...result, date: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
                  <input
                    type="text"
                    value={result.reference}
                    readOnly
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={reset}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveExpense}
                disabled={processing}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition"
              >
                {processing ? 'Saving...' : 'Save Expense'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}