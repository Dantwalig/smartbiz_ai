'use client';

import { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, Users, DollarSign, Package, ArrowRight, Sparkles } from 'lucide-react';

export default function InsightsPage() {
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const response = await fetch('/api/insights');
      const data = await response.json();
      setInsights(data);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
      // Demo data
      setInsights([
        {
          id: 'ins_001',
          type: 'pricing',
          title: 'Increase Chicken Plate Price',
          description: 'Your chicken plate is priced 15% below market average. Competitors charge RWF 3,500-4,000. Raising to RWF 3,800 could boost monthly revenue significantly.',
          estimatedImpact: 80000,
          priority: 'high',
          actionSteps: [
            'Survey 3 nearby restaurants for current chicken plate prices',
            'Test new price (RWF 3,800) for 2 weeks',
            'Monitor customer feedback and sales volume',
            'Adjust based on results'
          ]
        },
        {
          id: 'ins_002',
          type: 'supplier',
          title: 'Switch to Nyarugenge Butchery',
          description: 'Fresh Meat Suppliers charges 12% above market rate. Nyarugenge Butchery offers same quality at lower prices with bulk discounts.',
          estimatedImpact: 45000,
          priority: 'high',
          actionSteps: [
            'Contact Nyarugenge Butchery for price quote',
            'Order trial batch to verify quality',
            'Negotiate monthly bulk pricing',
            'Gradually transition if quality matches'
          ]
        },
        {
          id: 'ins_003',
          type: 'cost-reduction',
          title: 'Bulk Purchase Packaging Materials',
          description: 'You buy packaging weekly. Switching to monthly bulk orders from Bulk Packaging Warehouse saves 15% and reduces delivery costs.',
          estimatedImpact: 18000,
          priority: 'medium',
          actionSteps: [
            'Calculate average monthly packaging needs',
            'Contact Bulk Packaging Warehouse for bulk quote',
            'Arrange storage space for monthly stock',
            'Place first bulk order'
          ]
        },
        {
          id: 'ins_004',
          type: 'marketing',
          title: 'Launch Weekend Special Menu',
          description: 'Weekend sales are 60% higher. A special weekend menu with premium items could capture more high-value customers.',
          estimatedImpact: 95000,
          priority: 'medium',
          actionSteps: [
            'Design 3-4 premium weekend dishes',
            'Create simple social media campaign',
            'Offer 10% early-bird discount (before 1 PM)',
            'Track weekend customer count and average spend'
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'pricing':
        return DollarSign;
      case 'supplier':
        return Users;
      case 'cost-reduction':
        return Package;
      case 'marketing':
        return TrendingUp;
      default:
        return Lightbulb;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pricing':
        return 'from-blue-500 to-blue-600';
      case 'supplier':
        return 'from-purple-500 to-purple-600';
      case 'cost-reduction':
        return 'from-green-500 to-green-600';
      case 'marketing':
        return 'from-orange-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (selectedInsight) {
    const Icon = getIcon(selectedInsight.type);
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <button
              onClick={() => setSelectedInsight(null)}
              className="text-blue-600 hover:text-blue-700 font-medium mb-4"
            >
              ← Back to All Insights
            </button>
            <h1 className="text-3xl font-bold text-gray-900">{selectedInsight.title}</h1>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className={`bg-gradient-to-br ${getTypeColor(selectedInsight.type)} rounded-xl shadow-lg p-8 text-white mb-6`}>
            <div className="flex items-center justify-between mb-4">
              <Icon className="w-12 h-12" />
              <span className={`px-3 py-1 bg-white/20 rounded-full text-sm font-medium`}>
                {selectedInsight.priority.toUpperCase()} PRIORITY
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-3">{selectedInsight.title}</h2>
            <p className="text-lg opacity-90">{selectedInsight.description}</p>
            <div className="mt-6 pt-6 border-t border-white/30">
              <p className="text-sm opacity-80 mb-2">Estimated Monthly Impact</p>
              <p className="text-4xl font-bold">+{selectedInsight.estimatedImpact.toLocaleString()} RWF</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-8 mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Action Plan</h3>
            <div className="space-y-4">
              {selectedInsight.actionSteps.map((step: string, idx: number) => (
                <div key={idx} className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold mr-4">
                    {idx + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-gray-800">{step}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition">
              Dismiss
            </button>
            <button className="px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition">
              Mark as Implemented
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center mb-4">
            <Sparkles className="w-8 h-8 mr-3" />
            <h1 className="text-4xl font-bold">AI Business Insights</h1>
          </div>
          <p className="text-purple-100 text-lg">
            Personalized recommendations to boost your profit and efficiency
          </p>
          <div className="mt-6 flex items-center">
            <div className="bg-white/20 rounded-lg px-4 py-2 mr-4">
              <p className="text-sm opacity-80">Total Potential Impact</p>
              <p className="text-2xl font-bold">
                +{insights.reduce((sum, i) => sum + i.estimatedImpact, 0).toLocaleString()} RWF/mo
              </p>
            </div>
            <div className="bg-white/20 rounded-lg px-4 py-2">
              <p className="text-sm opacity-80">Active Insights</p>
              <p className="text-2xl font-bold">{insights.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['All', 'High Priority', 'Pricing', 'Suppliers', 'Cost Reduction', 'Marketing'].map((filter) => (
            <button
              key={filter}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium whitespace-nowrap transition"
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights.map((insight) => {
            const Icon = getIcon(insight.type);
            return (
              <div
                key={insight.id}
                onClick={() => setSelectedInsight(insight)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${getTypeColor(insight.type)}`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPriorityColor(insight.priority)}`}>
                    {insight.priority.toUpperCase()}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">{insight.title}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{insight.description}</p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Estimated Impact</p>
                    <p className="text-2xl font-bold text-green-600">+{insight.estimatedImpact.toLocaleString()} RWF</p>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {insights.length === 0 && (
          <div className="text-center py-16">
            <Lightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Insights Yet</h3>
            <p className="text-gray-600">Add more revenue and expense data to get personalized recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
}