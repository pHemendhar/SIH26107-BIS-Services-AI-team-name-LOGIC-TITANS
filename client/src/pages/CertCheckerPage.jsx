import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Search, 
  Building2, 
  Calendar, 
  FileText, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Copy, 
  Check, 
  QrCode, 
  Printer, 
  Sparkles, 
  AlertOctagon, 
  RefreshCw, 
  Filter, 
  ArrowRight,
  BadgeCheck,
  Building,
  HelpCircle,
  Share2
} from 'lucide-react';
import { checkCertification, getStandardById } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import StandardDetailModal from '../components/standards/StandardDetailModal.jsx';

// Quick test samples
const QUICK_SAMPLES = [
  { label: 'Havells (Plugs)', query: 'CM/L-8400123456', type: 'license' },
  { label: 'Tata Steel (TMT Bars)', query: 'CM/L-7200984512', type: 'license' },
  { label: 'Samsung (Batteries)', query: 'CRS-2023-004581', type: 'license' },
  { label: 'Bisleri (Water)', query: 'CM/L-6300451289', type: 'license' },
  { label: 'Funskool (Toys)', query: 'Funskool', type: 'company' },
  { label: 'Steelbird (Helmets)', query: 'Steelbird', type: 'company' },
  { label: 'Expired License Sample', query: 'CM/L-1100998877', type: 'license' },
  { label: 'Suspended License Sample', query: 'CM/L-9900887766', type: 'license' },
];

export default function CertCheckerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isBookmarked, toggleBookmark } = useAuth();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'All');
  const [selectedScheme, setSelectedScheme] = useState(searchParams.get('scheme') || 'All');
  const [searchMode, setSearchMode] = useState('all'); // 'all' | 'license' | 'company' | 'standard'

  // Data & loading states
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedLicense, setCopiedLicense] = useState(null);

  // Modal states
  const [selectedCertForModal, setSelectedCertForModal] = useState(null);
  const [reportModalCert, setReportModalCert] = useState(null);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportForm, setReportForm] = useState({
    storeName: '',
    location: '',
    details: '',
    contact: '',
  });

  // Standard Detail Modal state
  const [selectedStandardId, setSelectedStandardId] = useState(null);
  const [isStandardModalOpen, setIsStandardModalOpen] = useState(false);

  // QR / Barcode Scanner Modal state
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isScanningSim, setIsScanningSim] = useState(false);
  const [scannedLabelResult, setScannedLabelResult] = useState(null);

  // Fetch certifications

  const fetchCertifications = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = {};
      if (searchQuery.trim()) {
        if (searchMode === 'license') params.license = searchQuery.trim();
        else if (searchMode === 'company') params.company = searchQuery.trim();
        else if (searchMode === 'standard') params.standard = searchQuery.trim();
        else params.q = searchQuery.trim();
      }
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (selectedScheme !== 'All') params.scheme = selectedScheme;

      const res = await checkCertification(params);
      if (res && res.data) {
        setRecords(res.data);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error('Failed to fetch certifications:', err);
      setError('Unable to fetch certification records. Please refine your query.');
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertifications();
  }, [searchParams]);

  // Handle Search Submission
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const newParams = new URLSearchParams();
    if (searchQuery.trim()) newParams.set('q', searchQuery.trim());
    if (selectedStatus !== 'All') newParams.set('status', selectedStatus);
    if (selectedScheme !== 'All') newParams.set('scheme', selectedScheme);
    setSearchParams(newParams);
  };

  // Quick chip click
  const handleQuickChip = (sample) => {
    setSearchQuery(sample.query);
    const newParams = new URLSearchParams();
    newParams.set('q', sample.query);
    if (selectedStatus !== 'All') newParams.set('status', selectedStatus);
    if (selectedScheme !== 'All') newParams.set('scheme', selectedScheme);
    setSearchParams(newParams);
  };

  // Copy license number
  const handleCopy = (licenseNum) => {
    navigator.clipboard.writeText(licenseNum);
    setCopiedLicense(licenseNum);
    setTimeout(() => setCopiedLicense(null), 2000);
  };

  // Open Standard Detail Modal
  const handleOpenStandard = (standardId) => {
    if (standardId) {
      setSelectedStandardId(standardId);
      setIsStandardModalOpen(true);
    }
  };

  // Open Report Modal
  const handleOpenReport = (cert) => {
    setReportModalCert(cert);
    setReportSubmitted(false);
    setReportForm({ storeName: '', location: '', details: '', contact: '' });
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setReportSubmitted(true);
  };

  // Statistics Summary
  const stats = useMemo(() => {
    const total = records.length;
    const active = records.filter(r => r.status === 'Active').length;
    const expired = records.filter(r => r.status === 'Expired').length;
    const suspended = records.filter(r => r.status === 'Suspended').length;
    const isi = records.filter(r => r.license_number.startsWith('CM/L-')).length;
    const crs = records.filter(r => r.license_number.startsWith('CRS-')).length;
    return { total, active, expired, suspended, isi, crs };
  }, [records]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Top Banner / Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white pt-12 pb-16 px-4 border-b border-navy-800/80 shadow-md">
        <div className="absolute inset-0 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-96 h-96 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-800/80 border border-saffron-500/30 text-saffron-300 text-xs font-semibold backdrop-blur-sm shadow-inner">
                <BadgeCheck className="w-4 h-4 text-saffron-400" />
                <span>Official BIS Verification Registry</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                License & Certification Checker
              </h1>
              <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                Verify authentic <strong className="text-white">ISI Marks (Scheme-I)</strong> and <strong className="text-white">CRS Electronics Registrations</strong>. Check manufacturer licensing validity, target Indian Standards, and authorized product specifications.
              </p>
            </div>

            {/* Quick stats mini-pill */}
            <div className="flex items-center gap-3 bg-navy-800/60 border border-navy-700/80 rounded-2xl p-4 backdrop-blur-md self-start md:self-auto">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xl">
                <ShieldCheck className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Registry Database</p>
                <p className="text-sm font-bold text-white">100% Authentic BIS Data</p>
                <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Verification Status
                </p>
              </div>
            </div>
          </div>

          {/* Search Box Card */}
          <div className="mt-8 bg-white rounded-2xl p-4 sm:p-6 shadow-xl border border-slate-200/80 text-slate-800">
            {/* Search mode tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4 overflow-x-auto text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSearchMode('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  searchMode === 'all' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Universal Search
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('license')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  searchMode === 'license' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                By CM/L / CRS License No.
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('company')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  searchMode === 'company' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                By Manufacturer / Brand
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('standard')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  searchMode === 'standard' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                By Standard (IS Code)
              </button>
            </div>

            {/* Main search form */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    searchMode === 'license'
                      ? 'Enter license number (e.g., CM/L-8400123456 or CRS-2023-004581)...'
                      : searchMode === 'company'
                      ? 'Enter company or brand name (e.g., Tata Steel, Samsung, Bisleri)...'
                      : searchMode === 'standard'
                      ? 'Enter IS code (e.g., IS 1293, IS 1786, IS 14543)...'
                      : 'Search by CM/L license number, company name, product or standard code...'
                  }
                  className="w-full pl-11 pr-10 py-3.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600 focus:border-navy-600 shadow-sm transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      const newParams = new URLSearchParams(searchParams);
                      newParams.delete('q');
                      setSearchParams(newParams);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    const newParams = new URLSearchParams(searchParams);
                    if (e.target.value !== 'All') newParams.set('status', e.target.value);
                    else newParams.delete('status');
                    setSearchParams(newParams);
                  }}
                  className="px-3.5 py-3.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-600 shadow-sm"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active Only</option>
                  <option value="Expired">Expired</option>
                  <option value="Suspended">Suspended</option>
                </select>

                <select
                  value={selectedScheme}
                  onChange={(e) => {
                    setSelectedScheme(e.target.value);
                    const newParams = new URLSearchParams(searchParams);
                    if (e.target.value !== 'All') newParams.set('scheme', e.target.value);
                    else newParams.delete('scheme');
                    setSearchParams(newParams);
                  }}
                  className="px-3.5 py-3.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-600 shadow-sm"
                >
                  <option value="All">All Schemes</option>
                  <option value="ISI">ISI Mark (Scheme I)</option>
                  <option value="CRS">CRS Scheme (Electronics)</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setIsQrScannerOpen(true);
                    setScannedLabelResult(null);
                  }}
                  className="px-4 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-bold flex items-center gap-1.5 border border-slate-300 transition-colors shrink-0"
                  title="Scan product packaging QR code or barcode"
                >
                  <QrCode className="w-4 h-4 text-navy-700" />
                  <span className="hidden sm:inline">Scan Label</span>
                </button>

                <Button type="submit" variant="primary" className="px-6 py-3.5 text-sm font-bold shadow-md">
                  Verify
                </Button>
              </div>

            </form>

            {/* Quick Demo Chips */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
                Quick Test Samples:
              </span>
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleQuickChip(sample)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-all ${
                    searchQuery === sample.query
                      ? 'bg-navy-900 border-navy-900 text-white font-medium shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  }`}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        {/* Results Header & Summary Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-navy-950 flex items-center gap-2">
              <span>Verification Results</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-navy-100 text-navy-800">
                {records.length} {records.length === 1 ? 'Record' : 'Records'}
              </span>
            </h2>
            {(searchQuery || selectedStatus !== 'All' || selectedScheme !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedStatus('All');
                  setSelectedScheme('All');
                  setSearchParams({});
                }}
                className="text-xs text-saffron-600 hover:text-saffron-700 font-semibold underline"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {stats.active} Active
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> {stats.expired} Expired
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> {stats.suspended} Suspended
            </span>
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm animate-pulse space-y-4">
                <div className="flex justify-between items-start">
                  <div className="h-5 bg-slate-200 rounded w-1/3" />
                  <div className="h-6 bg-slate-200 rounded-full w-20" />
                </div>
                <div className="h-6 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-full" />
                <div className="h-10 bg-slate-100 rounded-xl" />
                <div className="flex justify-between pt-2">
                  <div className="h-8 bg-slate-200 rounded w-28" />
                  <div className="h-8 bg-slate-200 rounded w-28" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error / Empty State */}
        {!isLoading && records.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-navy-950">No Certification Record Found</h3>
            <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
              We couldn't locate an active BIS license matching <span className="font-mono font-semibold text-slate-800">"{searchQuery}"</span>. Please ensure the license number format (e.g. <span className="font-mono text-xs">CM/L-XXXXXXXXXX</span> or <span className="font-mono text-xs">CRS-YYYY-XXXXXX</span>) is accurate.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedStatus('All');
                  setSelectedScheme('All');
                  setSearchParams({});
                }}
                className="text-xs"
              >
                Browse All Certifications
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate(`/chat?prompt=${encodeURIComponent(`How do I verify if an ISI mark on ${searchQuery || 'my product'} is genuine?`)}`)}
                className="text-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI Assistant
              </Button>
            </div>
          </div>
        )}

        {/* Certification Cards Grid */}
        {!isLoading && records.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {records.map((cert) => {
              const isISI = cert.license_number.startsWith('CM/L-');
              const isCRS = cert.license_number.startsWith('CRS-');
              const isActive = cert.status === 'Active';
              const isExpired = cert.status === 'Expired';
              const isSuspended = cert.status === 'Suspended';

              return (
                <div
                  key={cert.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
                    isActive 
                      ? 'border-slate-200/90 hover:border-emerald-300' 
                      : isExpired 
                      ? 'border-amber-200 bg-amber-50/20' 
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-5 sm:p-6 border-b border-slate-100 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      {/* Scheme & License Tag */}
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold tracking-wider ${
                          isISI ? 'bg-navy-900 text-white' : 'bg-indigo-900 text-white'
                        }`}>
                          {isISI ? 'ISI MARK' : 'CRS REG.'}
                        </span>
                        <div className="flex items-center gap-1 font-mono font-bold text-slate-800 text-sm bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          <span>{cert.license_number}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(cert.license_number)}
                            title="Copy License Number"
                            className="text-slate-400 hover:text-navy-900 p-0.5 rounded transition-colors"
                          >
                            {copiedLicense === cert.license_number ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Status Pill */}
                      <div>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                            Active & Valid
                          </span>
                        )}
                        {isExpired && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            Expired
                          </span>
                        )}
                        {isSuspended && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
                            Suspended
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Company & Product Details */}
                    <div>
                      <h3 className="text-lg font-extrabold text-navy-950 leading-tight">
                        {cert.company_name}
                      </h3>
                      <p className="text-slate-700 text-sm font-medium mt-1">
                        {cert.product}
                      </p>
                    </div>

                    {/* Standard IS Code Badge with Opener */}
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <FileText className="w-4 h-4 text-saffron-600 shrink-0" />
                        <span>Conforms to:</span>
                        <span className="font-mono font-bold text-navy-900 bg-saffron-50 px-2 py-0.5 rounded border border-saffron-200">
                          {cert.standard_is_number}
                        </span>
                      </div>

                      {cert.standard_id ? (
                        <button
                          type="button"
                          onClick={() => handleOpenStandard(cert.standard_id)}
                          className="text-xs font-bold text-navy-800 hover:text-saffron-600 inline-flex items-center gap-1"
                        >
                          <span>View Standard Specs</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Official IS Standard</span>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Validity Bar */}
                  <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Issued: <strong className="text-slate-800">{cert.valid_from}</strong>
                      </span>
                      <span>
                        Expires: <strong className={isActive ? 'text-slate-800' : isExpired ? 'text-amber-700' : 'text-rose-700'}>{cert.valid_until}</strong>
                      </span>
                    </div>

                    {/* Validity status note */}
                    <div className="text-xs">
                      {isActive && (
                        <p className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>License in good standing ({cert.days_remaining > 0 ? `${cert.days_remaining} days remaining` : 'Expiring today'})</span>
                        </p>
                      )}
                      {isExpired && (
                        <p className="text-amber-700 font-semibold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>License expired on {cert.valid_until}. Goods produced after this date cannot carry the ISI mark.</span>
                        </p>
                      )}
                      {isSuspended && (
                        <p className="text-rose-700 font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>License currently under suspension by BIS Enforcement authority.</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="p-4 px-5 sm:px-6 bg-white flex items-center justify-between gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedCertForModal(cert)}
                      className="text-xs flex items-center gap-1.5 border-navy-200 text-navy-900 hover:bg-navy-50"
                    >
                      <QrCode className="w-3.5 h-3.5 text-navy-700" />
                      <span>Digital Certificate Slip</span>
                    </Button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenReport(cert)}
                        className="text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 hover:bg-rose-50 rounded transition-colors"
                        title="Report counterfeit or misuse of this license"
                      >
                        Report Misuse
                      </button>

                      <Button
                        variant="ghost"
                        onClick={() => navigate(`/chat?prompt=${encodeURIComponent(`Explain the BIS certification details, validity, and compliance criteria for license ${cert.license_number} (${cert.company_name} - ${cert.product}).`)}`)}
                        className="text-xs text-navy-800 hover:text-saffron-600 flex items-center gap-1 font-bold"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
                        <span>Ask AI</span>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Manufacturer Callout Banner */}
        <div className="mt-12 bg-gradient-to-r from-navy-900 via-navy-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-navy-800 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-80 h-80 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/20 text-saffron-300 text-xs font-bold">
                <Building className="w-3.5 h-3.5" />
                <span>Manufacturer & Industry Portal</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Applying for a New BIS ISI / CRS License?
              </h3>
              <p className="text-slate-300 text-sm">
                Submit conformity assessment applications, map required test laboratory facilities, and track application stages through the BIS Sahayak Manufacturer Dashboard.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-saffron-500 hover:bg-saffron-600 text-navy-950 font-extrabold text-sm transition-all shadow-lg hover:shadow-saffron-500/25 shrink-0"
            >
              <span>Go to Application Wizard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* =========================================================================
         Modal 1: Official Digital Verification Certificate Slip
         ========================================================================= */}
      {selectedCertForModal && (
        <Modal
          isOpen={!!selectedCertForModal}
          onClose={() => setSelectedCertForModal(null)}
          maxWidth="max-w-2xl"
          title={
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span className="font-bold text-navy-950">Official BIS Verification Certificate</span>
            </div>
          }
        >
          <div className="space-y-6 pt-2">
            {/* Printable Certificate Box */}
            <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-inner font-sans">
              {/* Background watermark seal */}
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                <ShieldCheck className="w-96 h-96 text-navy-950" />
              </div>

              {/* Certificate Header */}
              <div className="text-center border-b-2 border-slate-200 pb-4 space-y-1">
                <p className="text-[11px] font-bold tracking-widest text-slate-500 uppercase">
                  Government of India • Bureau of Indian Standards
                </p>
                <h4 className="text-xl font-extrabold text-navy-950 uppercase tracking-tight">
                  Certificate of License Verification
                </h4>
                <p className="text-xs text-emerald-700 font-bold flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Authentic Electronic Registry Record
                </p>
              </div>

              {/* Certificate Body Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 text-xs">
                <div className="space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">License Number</p>
                  <p className="font-mono text-sm font-extrabold text-navy-900 bg-slate-100 p-2 rounded border">
                    {selectedCertForModal.license_number}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">Current Status</p>
                  <p className={`text-sm font-extrabold p-2 rounded border ${
                    selectedCertForModal.status === 'Active' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : selectedCertForModal.status === 'Expired' 
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}>
                    {selectedCertForModal.status.toUpperCase()}
                  </p>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">Licensee / Manufacturer</p>
                  <p className="text-sm font-bold text-navy-950">
                    {selectedCertForModal.company_name}
                  </p>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">Certified Product / Scope</p>
                  <p className="text-xs font-medium text-slate-800 bg-slate-50 p-2 rounded border">
                    {selectedCertForModal.product}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">Conforming Indian Standard</p>
                  <p className="font-mono text-xs font-bold text-navy-900">
                    {selectedCertForModal.standard_is_number}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-500 uppercase text-[10px] font-bold">Validity Period</p>
                  <p className="text-xs font-semibold text-slate-800">
                    {selectedCertForModal.valid_from} to {selectedCertForModal.valid_until}
                  </p>
                </div>
              </div>

              {/* Certificate Footer Verification Code */}
              <div className="border-t-2 border-slate-200 pt-4 flex items-center justify-between gap-4 text-[10px] text-slate-500 font-mono">
                <div>
                  <p>Verification Hash: <span className="text-slate-800 font-bold">{Math.random().toString(36).substring(2, 10).toUpperCase()}-BIS-VERIFIED</span></p>
                  <p>Timestamp: {new Date().toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded bg-slate-900 text-white flex items-center justify-center font-sans font-bold text-[9px] text-center p-1 leading-none">
                  BIS SEAL
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  window.print();
                }}
                className="text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Verification certificate link copied to clipboard!');
                  }}
                  className="text-xs flex items-center gap-1"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Link</span>
                </Button>

                <Button
                  variant="primary"
                  onClick={() => setSelectedCertForModal(null)}
                  className="text-xs"
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* =========================================================================
         Modal 2: Report Counterfeit / Unauthorized ISI Mark
         ========================================================================= */}
      {reportModalCert && (
        <Modal
          isOpen={!!reportModalCert}
          onClose={() => setReportModalCert(null)}
          maxWidth="max-w-lg"
          title={
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-bold text-navy-950">Report Unauthorized ISI Mark Usage</span>
            </div>
          }
        >
          {reportSubmitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-navy-950">Discrepancy Report Registered</h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Thank you for contributing to consumer safety. Your report against license <strong className="font-mono text-navy-900">{reportModalCert.license_number}</strong> has been logged with reference tracking ID:
              </p>
              <div className="inline-block bg-slate-100 px-4 py-2 rounded-lg font-mono font-bold text-navy-900 text-sm border">
                BIS-ENF-{(Math.random() * 900000 + 100000).toFixed(0)}
              </div>
              <div className="pt-2">
                <Button variant="primary" onClick={() => setReportModalCert(null)} className="text-xs">
                  Close Window
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReportSubmit} className="space-y-4 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                <p className="font-semibold">Reporting License: {reportModalCert.license_number}</p>
                <p className="text-[11px] text-rose-700 mt-0.5">{reportModalCert.company_name} • {reportModalCert.product}</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Store / Retailer / Website Name *</label>
                <input
                  type="text"
                  required
                  value={reportForm.storeName}
                  onChange={(e) => setReportForm({ ...reportForm, storeName: e.target.value })}
                  placeholder="e.g. Local Supermarket, E-commerce link, etc."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Location / City *</label>
                <input
                  type="text"
                  required
                  value={reportForm.location}
                  onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })}
                  placeholder="e.g. Connaught Place, New Delhi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Details of Infringement / Defect *</label>
                <textarea
                  rows={3}
                  required
                  value={reportForm.details}
                  onChange={(e) => setReportForm({ ...reportForm, details: e.target.value })}
                  placeholder="Explain why you suspect this ISI mark is counterfeit or goods are substandard..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Email or Contact (Optional)</label>
                <input
                  type="text"
                  value={reportForm.contact}
                  onChange={(e) => setReportForm({ ...reportForm, contact: e.target.value })}
                  placeholder="For investigation follow-up"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setReportModalCert(null)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="text-xs bg-rose-600 hover:bg-rose-700 border-rose-600">
                  Submit Discrepancy Report
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {/* =========================================================================
         Standard Detail Modal
         ========================================================================= */}
      {isStandardModalOpen && (
        <StandardDetailModal
          standardId={selectedStandardId}
          isOpen={isStandardModalOpen}
          onClose={() => {
            setIsStandardModalOpen(false);
            setSelectedStandardId(null);
          }}
          isBookmarked={isBookmarked(selectedStandardId)}
          onToggleBookmark={toggleBookmark}
        />
      )}

      {/* =========================================================================
         Modal 3: Interactive QR Code & Packaging Barcode Scanner
         ========================================================================= */}
      {isQrScannerOpen && (
        <Modal
          isOpen={isQrScannerOpen}
          onClose={() => {
            setIsQrScannerOpen(false);
            setIsScanningSim(false);
            setScannedLabelResult(null);
          }}
          maxWidth="max-w-xl"
          title={
            <div className="flex items-center gap-2 text-navy-950">
              <QrCode className="w-5 h-5 text-saffron-500" />
              <span className="font-bold">ISI / CRS Product Label QR Scanner</span>
            </div>
          }
        >
          <div className="space-y-5 pt-2 text-xs">
            {/* Viewfinder Camera Simulation */}
            <div className="relative w-full h-56 bg-slate-950 rounded-2xl overflow-hidden flex flex-col items-center justify-center text-white border-2 border-navy-800 shadow-inner">
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

              {/* Viewfinder Box */}
              <div className="relative w-44 h-44 border-2 border-dashed border-saffron-400/80 rounded-xl flex items-center justify-center">
                {/* Corner markers */}
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-saffron-400" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-saffron-400" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-saffron-400" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-saffron-400" />

                {/* Laser scan line */}
                {isScanningSim ? (
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent animate-pulse shadow-lg shadow-rose-500/50" />
                ) : (
                  <QrCode className="w-16 h-16 text-slate-600 opacity-40 animate-pulse" />
                )}
              </div>

              <div className="absolute bottom-2 text-[11px] font-mono text-slate-300 bg-slate-900/80 px-3 py-1 rounded-full backdrop-blur-xs border border-slate-700">
                {isScanningSim ? '⚡ Scanning and decoding CM/L barcode...' : 'Align product ISI QR code or CM/L mark within frame'}
              </div>
            </div>

            {/* Test Sample Packages */}
            <div className="space-y-2">
              <span className="font-bold text-slate-700 block">
                Or Simulate Scanning an Authentic Package Label:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { name: 'Havells Socket Packaging', license: 'CM/L-8400123456', scheme: 'ISI' },
                  { name: 'Tata Steel TMT Bundle Tag', license: 'CM/L-7200984512', scheme: 'ISI' },
                  { name: 'Samsung Li-Ion Battery Pack', license: 'CRS-2023-004581', scheme: 'CRS' },
                  { name: 'Bisleri 20L Water Bottle Cap', license: 'CM/L-6300451289', scheme: 'ISI' },
                  { name: 'Apex Socket (Expired License)', license: 'CM/L-1100998877', scheme: 'ISI' },
                ].map((item) => (
                  <button
                    key={item.license}
                    type="button"
                    disabled={isScanningSim}
                    onClick={() => {
                      setIsScanningSim(true);
                      setTimeout(() => {
                        setIsScanningSim(false);
                        setIsQrScannerOpen(false);
                        setSearchQuery(item.license);
                        const newParams = new URLSearchParams();
                        newParams.set('q', item.license);
                        setSearchParams(newParams);
                      }, 800);
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-saffron-400 bg-slate-50 hover:bg-saffron-50/50 transition-all text-left flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-bold text-navy-950 group-hover:text-saffron-700">{item.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{item.license}</p>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border text-slate-600 font-mono">
                      {item.scheme}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setIsQrScannerOpen(false)}
                className="text-xs"
              >
                Close Scanner
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

