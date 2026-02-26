// Marketing Landing Page
// frontend/src/pages/LandingPage.tsx

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

const features = [
  {
    icon: '🏢',
    title: 'Property Management',
    description: 'Manage unlimited properties and units with comprehensive tracking, from single-family homes to large apartment complexes.',
  },
  {
    icon: '👥',
    title: 'Tenant Portal',
    description: 'Give tenants 24/7 access to pay rent, submit maintenance requests, and communicate with your team.',
  },
  {
    icon: '💰',
    title: 'Online Payments',
    description: 'Accept rent payments via ACH, credit card, or cash with automatic late fee calculation and autopay.',
  },
  {
    icon: '🔧',
    title: 'Maintenance Tracking',
    description: 'Streamline work orders from submission to completion with vendor assignment, scheduling, and cost tracking.',
  },
  {
    icon: '📊',
    title: 'Financial Reporting',
    description: 'Real-time dashboards, owner statements, P&L reports, and tax-ready 1099 generation.',
  },
  {
    icon: '🤖',
    title: 'AI-Powered Insights',
    description: 'Get intelligent recommendations for rent pricing, churn prediction, and maintenance forecasting.',
  },
  {
    icon: '📱',
    title: 'Mobile Ready',
    description: 'Manage your properties from anywhere with our fully responsive web app and native mobile apps.',
  },
  {
    icon: '🔗',
    title: 'Integrations',
    description: 'Connect with QuickBooks, Stripe, Plaid, DocuSign, Twilio, and 20+ other tools you already use.',
  },
];

const pricing = [
  {
    name: 'Starter',
    price: 49,
    units: 'Up to 50 units',
    features: [
      'Property & unit management',
      'Tenant portal',
      'Online payments',
      'Maintenance tracking',
      'Basic reporting',
      'Email support',
    ],
  },
  {
    name: 'Professional',
    price: 149,
    units: 'Up to 250 units',
    popular: true,
    features: [
      'Everything in Starter',
      'Owner portal',
      'Advanced analytics',
      'QuickBooks sync',
      'E-signatures',
      'SMS notifications',
      'API access',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    units: 'Unlimited units',
    features: [
      'Everything in Professional',
      'AI-powered insights',
      'Custom integrations',
      'White-label options',
      'Dedicated account manager',
      'SLA guarantees',
      'On-premise deployment',
      '24/7 phone support',
    ],
  },
];

const testimonials = [
  {
    quote: "PropFlow transformed how we manage our 500-unit portfolio. We've cut admin time by 60% and tenant satisfaction is at an all-time high.",
    author: 'Sarah Chen',
    role: 'Property Manager',
    company: 'Skyline Properties',
    image: '👩‍💼',
  },
  {
    quote: "The AI recommendations alone paid for the software. We identified $50K in rent optimization opportunities in the first month.",
    author: 'Michael Torres',
    role: 'CEO',
    company: 'Urban Living LLC',
    image: '👨‍💼',
  },
  {
    quote: "Finally, a property management system that actually works. The tenant portal reduced our support calls by 80%.",
    author: 'Jennifer Adams',
    role: 'Operations Director',
    company: 'Coastal Rentals',
    image: '👩‍💼',
  },
];

const stats = [
  { value: '50,000+', label: 'Units Managed' },
  { value: '$2B+', label: 'Rent Collected' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9/5', label: 'Customer Rating' },
];

export function LandingPage() {
  const [email, setEmail] = useState('');

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏠</span>
              <span className="text-xl font-bold text-blue-600">PropFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-gray-900">Features</a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900">Pricing</a>
              <a href="#testimonials" className="text-gray-600 hover:text-gray-900">Testimonials</a>
              <Link to="/login" className="text-gray-600 hover:text-gray-900">Login</Link>
              <Link to="/register">
                <Button>Start Free Trial</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium mb-6">
            <span>🎉</span> Now with AI-powered insights
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Property Management
            <br />
            <span className="text-blue-600">Made Simple</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            The all-in-one platform for modern property managers. Streamline operations, 
            delight tenants, and grow your portfolio with intelligent automation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto px-8">
                Start Free 14-Day Trial
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-8">
              📺 Watch Demo
            </Button>
          </div>
          <p className="text-sm text-gray-500 mb-8">
            No credit card required • Free migration assistance • Cancel anytime
          </p>

          {/* Hero Image/Dashboard Preview */}
          <div className="relative mx-auto max-w-5xl">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-1 shadow-2xl">
              <div className="bg-gray-900 rounded-lg overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-800">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 min-h-[400px] flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-4 w-full max-w-3xl">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-3xl mb-2">📊</div>
                      <div className="text-2xl font-bold text-gray-900">96.5%</div>
                      <div className="text-sm text-gray-500">Occupancy Rate</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-3xl mb-2">💰</div>
                      <div className="text-2xl font-bold text-green-600">$284,500</div>
                      <div className="text-sm text-gray-500">Monthly Revenue</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-3xl mb-2">🔧</div>
                      <div className="text-2xl font-bold text-gray-900">12</div>
                      <div className="text-sm text-gray-500">Open Work Orders</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-blue-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Manage Properties
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From rent collection to maintenance tracking, PropFlow handles it all so you can focus on growing your portfolio.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="p-6 rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-indigo-900 via-blue-900 to-purple-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-sm mb-4">
                ✨ Powered by AI
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Intelligent Property Management
              </h2>
              <p className="text-lg text-blue-200 mb-8">
                Our AI assistant analyzes your portfolio to provide actionable insights that help you maximize revenue and reduce costs.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="text-green-400">✓</span>
                  <div>
                    <strong className="text-white">Rent Optimization</strong>
                    <p className="text-blue-200 text-sm">Get market-based rent recommendations for every unit</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400">✓</span>
                  <div>
                    <strong className="text-white">Churn Prediction</strong>
                    <p className="text-blue-200 text-sm">Identify at-risk tenants before they leave</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400">✓</span>
                  <div>
                    <strong className="text-white">Maintenance Forecasting</strong>
                    <p className="text-blue-200 text-sm">Predict equipment failures and plan proactively</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-400">✓</span>
                  <div>
                    <strong className="text-white">Smart Assistant</strong>
                    <p className="text-blue-200 text-sm">Ask questions in plain English and get instant answers</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm">👤</div>
                  <div className="bg-white/20 rounded-lg px-4 py-2 max-w-xs">
                    What's my occupancy rate and any units I should worry about?
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <div className="bg-blue-500 rounded-lg px-4 py-2 max-w-sm text-sm">
                    Your occupancy is 96.5% (193/200 units). I found 3 leases expiring in 30 days with high churn risk. Would you like me to draft renewal offers with a 3% increase?
                  </div>
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm">🤖</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">
              Start free, upgrade as you grow. No hidden fees.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricing.map((plan, index) => (
              <div 
                key={index} 
                className={`rounded-xl p-8 ${
                  plan.popular 
                    ? 'bg-blue-600 text-white ring-4 ring-blue-600 ring-offset-2' 
                    : 'bg-white border border-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className="text-sm font-medium text-blue-200 mb-2">Most Popular</div>
                )}
                <h3 className={`text-2xl font-bold mb-1 ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <div className={`text-sm mb-4 ${plan.popular ? 'text-blue-200' : 'text-gray-500'}`}>
                  {plan.units}
                </div>
                <div className="mb-6">
                  {typeof plan.price === 'number' ? (
                    <>
                      <span className={`text-4xl font-bold ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                        ${plan.price}
                      </span>
                      <span className={plan.popular ? 'text-blue-200' : 'text-gray-500'}>/month</span>
                    </>
                  ) : (
                    <span className={`text-4xl font-bold ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                      {plan.price}
                    </span>
                  )}
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className={plan.popular ? 'text-blue-200' : 'text-green-500'}>✓</span>
                      <span className={plan.popular ? 'text-blue-100' : 'text-gray-600'}>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  variant={plan.popular ? 'secondary' : 'default'}
                  className={`w-full ${plan.popular ? 'bg-white text-blue-600 hover:bg-blue-50' : ''}`}
                >
                  {plan.price === 'Custom' ? 'Contact Sales' : 'Start Free Trial'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Loved by Property Managers
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of property managers who've transformed their operations with PropFlow.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
                <div className="flex items-center gap-1 text-yellow-400 mb-4">
                  {'★★★★★'.split('').map((star, i) => <span key={i}>{star}</span>)}
                </div>
                <p className="text-gray-600 mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">
                    {testimonial.image}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.author}</div>
                    <div className="text-sm text-gray-500">{testimonial.role}, {testimonial.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Property Management?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join 2,000+ property managers who've switched to PropFlow. Start your free trial today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-6 py-3 rounded-lg text-gray-900 w-full sm:w-80"
            />
            <Link to={`/register?email=${encodeURIComponent(email)}`}>
              <Button size="lg" variant="secondary" className="w-full sm:w-auto bg-white text-blue-600 hover:bg-blue-50">
                Start Free Trial →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gray-900 text-gray-400">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🏠</span>
                <span className="text-xl font-bold text-white">PropFlow</span>
              </div>
              <p className="text-sm">
                The modern property management platform for landlords and property managers.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Integrations</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy</a></li>
                <li><a href="#" className="hover:text-white">Terms</a></li>
                <li><a href="#" className="hover:text-white">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-sm text-center">
            © {new Date().getFullYear()} PropFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
