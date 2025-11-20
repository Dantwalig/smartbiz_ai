'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Users, FileText, Lightbulb, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todayProfit: 0,
    weekRevenue: 0,
    weekProfit: 0,
    monthRevenue: 0,
    monthProfit: 0,
    profitMargin: 0,
    taxEstimate: 0,
    healthScore: 0,
    insightCount: 0
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('/api/dashboard-stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      // Use demo data
      setStats({
        todayRevenue: 145000,
        todayProfit: 52000,
        weekRevenue: 890000,
        weekProfit: 312000,
        monthRevenue: 3600000,
        monthProfit: 1260000,
        profitMargin: 35,
        taxEstimate: 108000,
        healthScore: 77,
        insightCount: 4
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, trend, trendUp }: any) => (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
        {trend && (
          <div className={`flex items-center text-sm font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
            {trendUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {trend}
          </div>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      <p className="text-sm text-gray-600 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back to SmartBiz AI</p>
            </div>
            <Link href="/revenue/add" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium">
              + Add Today's Sales
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Today's Revenue"
            value={`${stats.todayRevenue.toLocaleString()} RWF`}
            subtitle={`Profit: ${stats.todayProfit.toLocaleString()} RWF`}
            icon={DollarSign}
            trend="+12%"
            trendUp={true}
          />
          <StatCard
            title="This Week"
            value={`${stats.weekRevenue.toLocaleString()} RWF`}
            subtitle={`Profit: ${stats.weekProfit.toLocaleString()} RWF`}
            icon={TrendingUp}
            trend="+8%"
            trendUp={true}
          />
          <StatCard
            title="This Month"
            value={`${stats.monthRevenue.toLocaleString()} RWF`}
            subtitle={`Profit: ${stats.monthProfit.toLocaleString()} RWF`}
            icon={TrendingUp}
          />
          <StatCard
            title="Profit Margin"
            value={`${stats.profitMargin}%`}
            subtitle="Above industry average"
            icon={TrendingUp}
            trend="+3%"
            trendUp={true}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Larger cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profit Card */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-8 text-white">
              <h2 className="text-xl font-semibold mb-4">Monthly Profit Overview</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-blue-100 text-sm mb-1">Revenue</p>
                  <p className="text-3xl font-bold">{(stats.monthRevenue / 1000000).toFixed(1)}M</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm mb-1">Expenses</p>
                  <p className="text-3xl font-bold">{((stats.monthRevenue - stats.monthProfit) / 1000000).toFixed(1)}M</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm mb-1">Net Profit</p>
                  <p className="text-3xl font-bold">{(stats.monthProfit / 1000000).toFixed(1)}M</p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-blue-400">
                <div className="flex justify-between items-center">
                  <span className="text-blue-100">Profit Margin</span>
                  <span className="text-2xl font-bold">{stats.profitMargin}%</span>
                </div>
              </div>
            </div>

            {/* Top Expenses */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Top Expenses This Month</h2>
                <Link href="/expenses" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All →
                </Link>
              </div>
              <div className="space-y-4">
                {[
                  { category: 'Food & Ingredients', amount: 730000, percent: 55 },
                  { category: 'Utilities', amount: 85000, percent: 12 },
                  { category: 'Packaging', amount: 120000, percent: 18 },
                  { category: 'Transportation', amount: 65000, percent: 10 }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.category}</p>
                      <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${item.percent}%` }}></div>
                      </div>
                    </div>
                    <p className="ml-4 text-sm font-semibold text-gray-900">{item.amount.toLocaleString()} RWF</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Suppliers Leaderboard */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Top Suppliers</h2>
                <Link href="/suppliers" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Fresh Meat Suppliers', amount: 450000, impact: -15, alert: true },
                  { name: 'Green Valley Vegetables', amount: 280000, impact: -8, alert: false },
                  { name: 'Kigali Packaging Co', amount: 120000, impact: -12, alert: true }
                ].map((supplier, idx) => (
                  <div key={idx} className={`flex items-center justify-between p-3 rounded-lg ${supplier.alert ? 'bg-red-50' : 'bg-gray-50'}`}>
                    <div>
                      <p className="font-medium text-gray-900">{supplier.name}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {supplier.amount.toLocaleString()} RWF
                        <span className={`ml-2 ${supplier.alert ? 'text-red-600' : 'text-gray-500'}`}>
                          ({supplier.impact}% margin impact)
                        </span>
                      </p>
                    </div>
                    {supplier.alert && (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">High Cost</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Quick Actions & Info */}
          <div className="space-y-6">
            {/* Health Score */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Health</h2>
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle cx="64" cy="64" r="56" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                    <circle 
                      cx="64" 
                      cy="64" 
                      r="56" 
                      stroke="#3b82f6" 
                      strokeWidth="8" 
                      fill="none" 
                      strokeDasharray={`${(stats.healthScore / 100) * 352} 352`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900">{stats.healthScore}</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-gray-600 mb-4">
                {stats.healthScore >= 80 ? 'Excellent' : stats.healthScore >= 60 ? 'Good' : 'Needs Attention'}
              </p>
              <Link href="/insights" className="block w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-900 py-2 rounded-lg text-sm font-medium transition">
                View Details →
              </Link>
            </div>

            {/* Tax Estimate */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Tax Estimate</h2>
                <FileText className="w-5 h-5 text-gray-400" />
              </div>
              <div className="mb-4">
                <p className="text-3xl font-bold text-gray-900">{stats.taxEstimate.toLocaleString()} RWF</p>
                <p className="text-sm text-gray-600 mt-1">This month (3% turnover tax)</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-green-800">✅ Compliance Score: 85/100</p>
              </div>
              <Link href="/taxes" className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition">
                View Tax Details
              </Link>
            </div>

            {/* AI Insights */}
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center mb-4">
                <Lightbulb className="w-6 h-6 mr-2" />
                <h2 className="text-lg font-semibold">AI Insights</h2>
              </div>
              <p className="text-purple-100 text-sm mb-4">
                {stats.insightCount} new recommendations to boost your profit
              </p>
              <div className="bg-white/20 rounded-lg p-3 mb-4">
                <p className="text-sm font-medium mb-1">Top Recommendation:</p>
                <p className="text-sm text-purple-100">Increase chicken plate price → +80K RWF/mo</p>
              </div>
              <Link href="/insights" className="block w-full text-center bg-white text-purple-600 py-2 rounded-lg text-sm font-medium hover:bg-purple-50 transition">
                View All Insights
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <Link href="/expenses/upload" className="block w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                  <p className="font-medium text-gray-900 text-sm">Upload MoMo Receipt</p>
                  <p className="text-xs text-gray-600 mt-1">Auto-extract expense details</p>
                </Link>
                <Link href="/revenue/add" className="block w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                  <p className="font-medium text-gray-900 text-sm">Add Daily Sales</p>
                  <p className="text-xs text-gray-600 mt-1">Record today's revenue</p>
                </Link>
                <Link href="/suppliers" className="block w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                  <p className="font-medium text-gray-900 text-sm">Manage Suppliers</p>
                  <p className="text-xs text-gray-600 mt-1">View spending analytics</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}