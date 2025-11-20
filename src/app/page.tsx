'use client'

import React, { useState } from 'react';
import { Sparkles, TrendingUp, FileText, Users, Zap, CheckCircle, ArrowRight, Camera, DollarSign, BarChart3, Shield, Smartphone, Cloud, ChevronDown, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const LandingPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const features = [
    {
      icon: Camera,
      title: 'MoMo OCR Magic',
      description: 'Upload MoMo screenshots. We extract amounts, suppliers, and dates instantly.',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: FileText,
      title: 'Statement Import',
      description: 'Upload entire CSV/PDF statements. Auto-identify business expenses with supplier matching.',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: TrendingUp,
      title: 'Instant Profit Cards',
      description: 'Real-time profit tracking: today, this week, this month. Know your margins instantly.',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: DollarSign,
      title: 'Rwanda Tax Calculator',
      description: '3% turnover tax automatically calculated with 85% compliance score tracking.',
      color: 'from-yellow-500 to-orange-600'
    },
    {
      icon: Sparkles,
      title: 'AI Business Insights',
      description: 'Get personalized recommendations to boost profit. See exact RWF impact per action.',
      color: 'from-pink-500 to-purple-600'
    },
    {
      icon: Users,
      title: 'Supplier Analytics',
      description: 'Detect cost leaks. Track spending patterns. Get alternative supplier suggestions.',
      color: 'from-indigo-500 to-blue-600'
    }
  ];

  const personas = [
    {
      emoji: '🍽️',
      title: 'Restaurant Owners',
      needs: 'Track daily profit, control supplier costs, manage food inventory expenses'
    },
    {
      emoji: '🏪',
      title: 'Shop Owners',
      needs: 'Monitor cash vs MoMo sales, inventory expenses, product profit margins'
    },
    {
      emoji: '💇',
      title: 'Salon Owners',
      needs: 'Product cost tracking, client revenue patterns, service profitability'
    },
    {
      emoji: '🛒',
      title: 'Market Vendors',
      needs: 'Simple expense logging, daily profit calculation, tax compliance help'
    }
  ];

  const stats = [
    { number: '2M+', label: 'Small Businesses in Rwanda' },
    { number: '< 2 min', label: 'Setup Time' },
    { number: '3%', label: 'Tax Auto-Calculated' },
    { number: '100%', label: 'Offline Ready' }
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Upload Your MoMo Data',
      description: 'Take a screenshot or upload your statement CSV/PDF',
      icon: Camera
    },
    {
      step: '2',
      title: 'AI Extracts Everything',
      description: 'Amounts, suppliers, dates auto-detected and categorized',
      icon: Zap
    },
    {
      step: '3',
      title: 'See Your Profit Instantly',
      description: 'Real-time dashboard with taxes, insights, and recommendations',
      icon: BarChart3
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">SmartBiz AI</span>
            </Link>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-700 hover:text-blue-600 transition">Features</a>
              <a href="#how-it-works" className="text-gray-700 hover:text-blue-600 transition">How It Works</a>
              <a href="#pricing" className="text-gray-700 hover:text-blue-600 transition">Pricing</a>
              <Link href="/dashboard">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                  Enter Demo
                </button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" className="block text-gray-700 hover:text-blue-600 transition py-2">Features</a>
              <a href="#how-it-works" className="block text-gray-700 hover:text-blue-600 transition py-2">How It Works</a>
              <a href="#pricing" className="block text-gray-700 hover:text-blue-600 transition py-2">Pricing</a>
              <Link href="/dashboard">
                <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                  Enter Demo
                </button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-linear-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              Built for Rwanda's Small Businesses
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              From MoMo Receipts to
              <span className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"> Business Intelligence</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed">
              Upload your MoMo screenshot. Get instant profit analysis, Rwanda tax calculations, and AI-powered growth tips—all in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/dashboard">
                <button className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold text-lg flex items-center justify-center shadow-lg shadow-blue-600/30">
                  Try Live Demo
                  <ArrowRight className="w-5 h-5 ml-2" />
                </button>
              </Link>
              <Link href="/expenses/upload">
                <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-900 rounded-xl hover:bg-gray-50 transition font-semibold text-lg border-2 border-gray-200">
                  Upload MoMo Receipt
                </button>
              </Link>
            </div>
            <p className="text-sm text-gray-500 mt-6">
              ✨ No credit card required • 🔒 Bank-level security • 📱 Works offline
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-5xl mx-auto">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 text-center shadow-lg border border-gray-100">
                <p className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Built for Every Business Owner
            </h2>
            <p className="text-xl text-gray-600">
              From restaurants to salons—if you use MoMo, we've got you covered
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {personas.map((persona, idx) => (
              <div key={idx} className="bg-linear-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200 hover:shadow-xl transition">
                <div className="text-5xl mb-4">{persona.emoji}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{persona.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{persona.needs}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Powerful Features, Simple Experience
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to run a profitable business—nothing you don't
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl transition group">
                  <div className={`w-14 h-14 bg-linear-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Get Started in 3 Simple Steps
            </h2>
            <p className="text-xl text-gray-600">
              No training needed. No complex setup. Just results.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {howItWorks.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="relative">
                  <div className="bg-linear-to-br from-blue-50 to-purple-50 rounded-2xl p-8 text-center border-2 border-blue-200">
                    <div className="w-16 h-16 bg-linear-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">
                      {step.step}
                    </div>
                    <Icon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                  {idx < howItWorks.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <ArrowRight className="w-8 h-8 text-blue-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-linear-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Trusted by Business Owners Across Rwanda
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            "SmartBiz saved me 10 hours per week on bookkeeping. Now I focus on growing my restaurant, not counting receipts."
          </p>
          <div className="flex items-center justify-center space-x-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="text-yellow-400 text-3xl">★</span>
            ))}
          </div>
          <p className="text-blue-100 font-medium">
            — Mama Ange, Restaurant Owner, Kigali
          </p>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">
              Start free. Upgrade when you're ready.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl p-8 border-2 border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
              <p className="text-gray-600 mb-6">Perfect for getting started</p>
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">0</span>
                <span className="text-xl text-gray-600"> RWF/mo</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Up to 50 transactions/month</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Basic profit tracking</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Tax calculator</span>
                </li>
              </ul>
              <Link href="/dashboard">
                <button className="w-full py-3 border-2 border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition font-semibold">
                  Try Demo Free
                </button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-linear-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white transform scale-105 shadow-2xl">
              <div className="inline-block px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-xs font-bold mb-4">
                MOST POPULAR
              </div>
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <p className="text-blue-100 mb-6">For serious business owners</p>
              <div className="mb-6">
                <span className="text-5xl font-bold">15,000</span>
                <span className="text-xl text-blue-100"> RWF/mo</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-3 mt-0.5 shrink-0" />
                  <span>Unlimited transactions</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-3 mt-0.5 shrink-0" />
                  <span>AI business insights</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-3 mt-0.5 shrink-0" />
                  <span>Statement auto-import</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-3 mt-0.5 shrink-0" />
                  <span>Supplier analytics</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-3 mt-0.5 shrink-0" />
                  <span>Priority support</span>
                </li>
              </ul>
              <Link href="/dashboard">
                <button className="w-full py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition font-semibold">
                  Start Demo Now
                </button>
              </Link>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white rounded-2xl p-8 border-2 border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Enterprise</h3>
              <p className="text-gray-600 mb-6">For growing businesses</p>
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">Custom</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Everything in Pro</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Multi-location support</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Custom integrations</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 shrink-0" />
                  <span className="text-gray-700">Dedicated account manager</span>
                </li>
              </ul>
              <Link href="/dashboard">
                <button className="w-full py-3 border-2 border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition font-semibold">
                  View Demo
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Business?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of Rwandan business owners who've switched from notebooks to SmartBiz AI.
          </p>
          <Link href="/dashboard">
            <button className="px-10 py-5 bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-2xl transition font-bold text-xl">
              Enter Live Demo
              <ArrowRight className="w-6 h-6 inline ml-2" />
            </button>
          </Link>
          <p className="text-sm text-gray-500 mt-6">
            No credit card required • Cancel anytime • 14-day money-back guarantee
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-linear-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold">SmartBiz AI</span>
              </div>
              <p className="text-gray-400 text-sm">
                MoMo-powered business intelligence for Rwanda's entrepreneurs.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/dashboard" className="hover:text-white transition">Dashboard</Link></li>
                <li><Link href="/expenses/upload" className="hover:text-white transition">Upload Receipt</Link></li>
                <li><Link href="/insights" className="hover:text-white transition">AI Insights</Link></li>
                <li><Link href="/taxes" className="hover:text-white transition">Tax Calculator</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/revenue/add" className="hover:text-white transition">Add Revenue</Link></li>
                <li><Link href="/expenses/upload-statement" className="hover:text-white transition">Import Statement</Link></li>
                <li><Link href="/suppliers/manage" className="hover:text-white transition">Manage Suppliers</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition">View Reports</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>© 2024 SmartBiz AI. Built with ❤️ in Rwanda for Rwandan businesses.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;