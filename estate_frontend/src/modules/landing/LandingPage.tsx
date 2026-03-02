import { Link } from 'react-router-dom';

import {
  Building2,
  Eye,
  Shield,
  TrendingUp,
  MessageCircle,
  ArrowRight
} from 'lucide-react';

export const LandingPage = () => {
  const stats = [
    { value: '50+', label: 'Active Projects' },
    { value: '5000+', label: 'Happy Investors' },
    { value: '99%', label: 'Transparency Score' },
    { value: '₹500Cr+', label: 'Funds Tracked' }
  ];

  const features = [
    {
      icon: Eye,
      title: 'Real-Time Progress Tracking',
      description: 'Daily photo & video updates from construction site with geo-verified timestamps.'
    },
    {
      icon: Shield,
      title: 'Complete Transparency',
      description: 'View fund utilization, expenses, and milestone completion in real-time.'
    },
    {
      icon: TrendingUp,
      title: 'Investment Security',
      description: 'Track your investment, payment schedules, and ROI with complete documentation.'
    },
    {
      icon: MessageCircle,
      title: 'Direct Communication',
      description: 'Connect directly with project managers, resolve queries, and participate in decisions.'
    }
  ];

  const steps = [
    {
      num: '01',
      title: 'Browse Projects',
      description: 'Explore verified real estate projects with complete documentation and RERA approvals.'
    },
    {
      num: '02',
      title: 'Invest Securely',
      description: 'Book your flat with secure payment gateway and digital documentation.'
    },
    {
      num: '03',
      title: 'Track Progress',
      description: 'Get daily updates, photos, videos, and milestone tracking until possession.'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200/50 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-indigo-700" strokeWidth={2} />
            <span className="text-xl font-bold text-indigo-800">BuildTrust</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:bg-indigo-600"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-indigo-900 pt-24 pb-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Trust Every Brick
            <br />
            <span className="text-emerald-400">Track Every Rupee</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            India's first real estate transparency platform. Track your property investment with
            daily construction updates, complete financial transparency, and direct builder
            communication.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-base font-semibold text-white shadow-lg transition hover:bg-emerald-400"
            >
              Explore Projects <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center rounded-lg border-2 border-white px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Start Investing
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-indigo-800/50 bg-indigo-900 py-12">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-white sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-slate-300">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose BuildTrust */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">
            Why Choose BuildTrust?
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
            Complete transparency and control over your real estate investment
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-200 text-emerald-600">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900">How It Works</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
            Simple, transparent, and secure investment process
          </p>
          <div className="mt-12 flex flex-col gap-12 md:flex-row md:gap-8">
            {steps.map((s) => (
              <div key={s.num} className="flex-1">
                <p className="text-4xl font-bold text-emerald-200">{s.num}</p>
                <h3 className="mt-2 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-indigo-900 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to Invest with Confidence?</h2>
          <p className="mt-3 text-slate-300">
            Join thousands of investors who trust BuildTrust for transparent real estate investments
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-emerald-400"
          >
            Get Started Today <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-indigo-600" />
            <span className="font-semibold text-slate-800">BuildTrust</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
