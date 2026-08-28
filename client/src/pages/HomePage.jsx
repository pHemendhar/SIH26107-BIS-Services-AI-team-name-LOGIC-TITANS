import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  ShieldCheck, 
  FileText, 
  ArrowRight, 
  BookOpen, 
  Layers, 
  Award, 
  Cpu, 
  Building2, 
  HelpCircle,
  TrendingUp,
  Zap,
  Check,
  ChevronRight
} from 'lucide-react';

export default function HomePage() {
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      navigate(`/standards?search=${encodeURIComponent(quickQuery.trim())}`);
    }
  };

  const sampleChips = [
    { label: 'IS 10500 Drinking Water', query: 'IS 10500' },
    { label: 'IS 1293 Plug & Socket', query: 'IS 1293' },
    { label: 'IS 9873 Toy Safety', query: 'IS 9873' },
    { label: 'IS 456 Concrete Code', query: 'IS 456' },
    { label: 'How to get ISI Mark?', query: 'ISI mark application process' },
    { label: 'CRS Lithium Battery IS 16046', query: 'IS 16046' },
  ];

  const categories = [
    { name: 'Electrical Safety', count: '5 Standards', icon: Zap, color: 'text-amber-500 bg-amber-50' },
    { name: 'Food Safety & Water', count: '5 Standards', icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-50' },
    { name: 'Construction & Steel', count: '5 Standards', icon: Building2, color: 'text-blue-500 bg-blue-50' },
    { name: 'Toy Safety (Mandatory)', count: '4 Standards', icon: Award, color: 'text-purple-500 bg-purple-50' },
    { name: 'Electronics & CRS', count: '4 Standards', icon: Cpu, color: 'text-indigo-500 bg-indigo-50' },
    { name: 'Textiles & PPE', count: '4 Standards', icon: ShieldCheck, color: 'text-rose-500 bg-rose-50' },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Background decorative grid/glow */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#FF9933_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-saffron-300">
            <Sparkles className="w-3.5 h-3.5 text-saffron-400 animate-pulse" />
            <span>National Standards Intelligence • RAG-Powered AI</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Your AI Guide to <span className="text-transparent bg-clip-text bg-gradient-to-r from-saffron-400 via-amber-300 to-saffron-200">Indian Standards</span> & BIS Services
          </h1>

          {/* Subtext */}
          <p className="text-slate-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
            Instant, verified assistance for Indian Standards (IS Codes), ISI mark conformity, Compulsory Registration Scheme (CRS), and quality compliance for citizens, manufacturers, and researchers.
          </p>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center bg-white rounded-2xl p-2 shadow-2xl border-2 border-white/20 focus-within:border-saffron-400 transition-all">
              <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Search standard by IS number, title, or product (e.g. IS 1293, Water, Helmets)..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                className="w-full px-3 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none bg-transparent"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-navy-800 text-white font-bold text-sm hover:bg-navy-900 transition-colors shadow-md shrink-0 flex items-center gap-1.5"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4 text-saffron-400" />
              </button>
            </div>
          </form>

          {/* Interactive Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
            <span className="text-slate-400 font-medium mr-1">Popular searches:</span>
            {sampleChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setQuickQuery(chip.query);
                  navigate(`/standards?search=${encodeURIComponent(chip.query)}`);
                }}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 transition-all text-xs flex items-center gap-1 hover:border-saffron-400/50"
              >
                <span>{chip.label}</span>
              </button>
            ))}
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/chat"
              className="px-6 py-3 rounded-xl font-bold text-sm text-navy-900 bg-saffron-400 hover:bg-saffron-300 shadow-lg hover:shadow-saffron-400/30 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-navy-900" />
              Ask AI Assistant
            </Link>
            <Link
              to="/certifications"
              className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-sm transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Verify ISI / CRS License
            </Link>
          </div>
        </div>
      </section>

      {/* 2. TRUST & STATS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-navy-900">30+</div>
              <div className="text-xs text-slate-500 font-medium">Standards Indexed</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-saffron-50 text-saffron-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-navy-900">100%</div>
              <div className="text-xs text-slate-500 font-medium">Grounded RAG AI</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-navy-900">14+</div>
              <div className="text-xs text-slate-500 font-medium">License Records</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-navy-900">24/7</div>
              <div className="text-xs text-slate-500 font-medium">Compliance Help</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-saffron-600 bg-saffron-50 inline-block px-3 py-1 rounded-full border border-saffron-200">
            Intelligent Platform Modules
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            Everything you need for Indian Standards compliance
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Designed for manufacturers seeking ISI marks, students researching technical specifications, and citizens verifying product safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="gov-card p-6 flex flex-col justify-between group hover:border-navy-300">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center group-hover:bg-navy-800 group-hover:text-white transition-colors">
                <Sparkles className="w-6 h-6 text-saffron-500" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">AI Chat Assistant</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                RAG-powered conversational engine that answers technical queries, explains testing criteria, and cites exact IS standard numbers without hallucinations.
              </p>
            </div>
            <Link
              to="/chat"
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-saffron-600 transition-colors pt-4 border-t border-slate-100"
            >
              <span>Try AI Assistant</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2 */}
          <div className="gov-card p-6 flex flex-col justify-between group hover:border-navy-300">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center group-hover:bg-navy-800 group-hover:text-white transition-colors">
                <Search className="w-6 h-6 text-saffron-500" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">Standards Search</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fast, filtered catalog of Indian Standards with multi-faceted search by IS number, domain category, publication year, and detailed technical scope.
              </p>
            </div>
            <Link
              to="/standards"
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-saffron-600 transition-colors pt-4 border-t border-slate-100"
            >
              <span>Browse Catalog</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 3 */}
          <div className="gov-card p-6 flex flex-col justify-between group hover:border-navy-300">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center group-hover:bg-navy-800 group-hover:text-white transition-colors">
                <ShieldCheck className="w-6 h-6 text-saffron-500" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">License Verification</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lookup mock/sample CM/L license numbers and company names to check validity, product scope, and active/expired status in real-time.
              </p>
            </div>
            <Link
              to="/certifications"
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-saffron-600 transition-colors pt-4 border-t border-slate-100"
            >
              <span>Check License</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 4 */}
          <div className="gov-card p-6 flex flex-col justify-between group hover:border-navy-300">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center group-hover:bg-navy-800 group-hover:text-white transition-colors">
                <Layers className="w-6 h-6 text-saffron-500" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">User Dashboard</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Personal workspace for manufacturers and citizens to bookmark standards, track certification intent applications, and view previous chat dialogues.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-saffron-600 transition-colors pt-4 border-t border-slate-100"
            >
              <span>Open Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS (3-STEP VISUAL SECTION) */}
      <section className="bg-slate-100/80 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-800">
              Seamless Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              How BIS Sahayak Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Three simple steps from product confusion to verified standard conformity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-full bg-navy-800 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">
                Ask or Search Your Product
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your product name (e.g. "LED Bulb" or "Drinking Water") or a specific standard identifier like "IS 1293" into the search bar or chat input.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-full bg-saffron-500 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">
                RAG Semantic Knowledge Match
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our AI indexes authentic BIS standard scopes and tests, retrieving exact matching sections to form a factual, grounded context block.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-navy-900 mb-2">
                Get Cited Compliance Actions
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive plain-language summaries, exact IS citations, testing mandates, and step-by-step guidance on obtaining ISI/CRS certification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DOMAIN CATEGORY EXPLORER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              Browse by Industry
            </span>
            <h2 className="text-2xl font-extrabold text-navy-900 mt-1">
              Explore Key Standard Sectors
            </h2>
          </div>
          <Link
            to="/standards"
            className="text-xs font-bold text-navy-800 hover:text-saffron-600 flex items-center gap-1 transition-colors"
          >
            <span>View all 30 standards</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => navigate(`/standards?category=${encodeURIComponent(cat.name)}`)}
                className="gov-card p-4 text-left group hover:scale-[1.02] transition-transform"
              >
                <div className={`w-10 h-10 rounded-lg ${cat.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-navy-900 group-hover:text-saffron-600 transition-colors line-clamp-2">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 font-medium">{cat.count}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gov-gradient-navy rounded-3xl p-8 sm:p-12 text-white text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to verify your product or standard?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Start by chatting with our AI assistant or searching our indexed catalog of Indian Standards.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/chat"
              className="px-6 py-3 rounded-xl font-bold text-sm text-navy-900 bg-saffron-400 hover:bg-saffron-300 transition-colors shadow-lg flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-navy-900" />
              Launch AI Assistant
            </Link>
            <Link
              to="/standards"
              className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
            >
              Browse Standards Database
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
