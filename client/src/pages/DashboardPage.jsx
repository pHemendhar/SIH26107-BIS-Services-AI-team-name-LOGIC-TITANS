import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bookmark, 
  MessageSquare, 
  FileCheck, 
  BarChart3, 
  Users, 
  ShieldAlert, 
  Plus, 
  Search, 
  Trash2, 
  ExternalLink, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Building2, 
  ArrowRight, 
  FileText, 
  Layers, 
  RefreshCw, 
  ChevronRight, 
  Calendar, 
  TrendingUp, 
  Eye, 
  Check, 
  Send,
  Scale
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { 
  getUserSavedStandards, 
  getChatHistory, 
  clearChatHistory, 
  getCertificationApplications, 
  submitCertificationApplication, 
  updateApplicationStatus, 
  getAdminAnalytics, 
  getAdminUsers,
  getStandards
} from '../services/api.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import StandardDetailModal from '../components/standards/StandardDetailModal.jsx';
import StandardsCompareModal, { StandardsCompareDock } from '../components/standards/StandardsCompareModal.jsx';

export default function DashboardPage() {
  const { user, isAdmin, isManufacturer, isPublic, role, toggleBookmark, isBookmarked } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Active tab state from URL params or default based on role
  const defaultTab = isAdmin ? 'analytics' : 'bookmarks';
  const activeTab = searchParams.get('tab') || defaultTab;

  const setActiveTab = (tab) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tab);
    setSearchParams(nextParams);
  };

  // State: Saved Standards
  const [savedStandards, setSavedStandards] = useState([]);
  const [savedSearchQuery, setSavedSearchQuery] = useState('');
  const [savedCategoryFilter, setSavedCategoryFilter] = useState('All');
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);

  // State: AI Chat History
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // State: Certification Applications (User & Admin)
  const [applications, setApplications] = useState([]);
  const [isLoadingApps, setIsLoadingApps] = useState(false);
  const [appStatusFilter, setAppStatusFilter] = useState('All');

  // State: Admin Analytics & Users
  const [adminAnalytics, setAdminAnalytics] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);

  // State: Standard Detail & Compare Modals
  const [selectedStandardId, setSelectedStandardId] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [comparedStandards, setComparedStandards] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // State: New Application Wizard Modal
  const [isAppWizardOpen, setIsAppWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [availableStandards, setAvailableStandards] = useState([]);
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [appSuccessMessage, setAppSuccessMessage] = useState(null);
  const [appForm, setAppForm] = useState({
    company_name: user?.name || '',
    factory_address: '',
    contact_person: '',
    contact_phone: '',
    target_is_number: 'IS 1293:2019',
    product_details: '',
    production_capacity: '',
    test_facilities: '',
    declaration_accepted: false,
  });

  // State: Admin status update loading
  const [updatingAppId, setUpdatingAppId] = useState(null);

  // Load Saved Standards
  const fetchSaved = async () => {
    try {
      setIsLoadingSaved(true);
      const res = await getUserSavedStandards();
      if (res && res.data) {
        setSavedStandards(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch saved standards:', err);
    } finally {
      setIsLoadingSaved(false);
    }
  };

  // Load AI History
  const fetchHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const res = await getChatHistory();
      if (res && res.data) {
        setChatHistory(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch chat history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Load Applications
  const fetchApplications = async () => {
    try {
      setIsLoadingApps(true);
      const res = await getCertificationApplications();
      if (res && res.data) {
        setApplications(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch applications:', err);
    } finally {
      setIsLoadingApps(false);
    }
  };

  // Load Admin Data
  const fetchAdminData = async () => {
    if (!isAdmin) return;
    try {
      setIsLoadingAdmin(true);
      const [analyticsRes, usersRes] = await Promise.all([
        getAdminAnalytics(),
        getAdminUsers(),
      ]);
      if (analyticsRes && analyticsRes.data) {
        setAdminAnalytics(analyticsRes.data);
      }
      if (usersRes && usersRes.data) {
        setAdminUsers(usersRes.data);
      }
    } catch (err) {
      console.warn('Could not fetch admin data:', err);
    } finally {
      setIsLoadingAdmin(false);
    }
  };

  // Load available standards for application dropdown
  const fetchStandardsList = async () => {
    try {
      const res = await getStandards({ limit: 50 });
      if (res && res.data && res.data.standards) {
        setAvailableStandards(res.data.standards);
      }
    } catch (err) {
      console.warn('Could not fetch standards list:', err);
    }
  };

  // Initial Load & Tab Changes
  useEffect(() => {
    fetchSaved();
    fetchHistory();
    fetchApplications();
    if (isAdmin) {
      fetchAdminData();
    }
    fetchStandardsList();

    // Check if URL specifies action=new
    if (searchParams.get('action') === 'new') {
      setIsAppWizardOpen(true);
    }
  }, [isAdmin, user]);

  // Handle Remove Saved Standard
  const handleRemoveSaved = async (stdId) => {
    await toggleBookmark(stdId);
    setSavedStandards((prev) => prev.filter((s) => s.id !== stdId));
    setComparedStandards((prev) => prev.filter((s) => s.id !== stdId));
  };

  // Handle Compare Standard Toggle
  const handleToggleCompare = (standard) => {
    setComparedStandards((prev) => {
      const exists = prev.find((s) => s.id === standard.id);
      if (exists) {
        return prev.filter((s) => s.id !== standard.id);
      }
      if (prev.length >= 3) {
        alert('You can compare up to 3 standards simultaneously.');
        return prev;
      }
      return [...prev, standard];
    });
  };

  // Handle Clear AI Chat History
  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear your AI question history?')) return;
    try {
      await clearChatHistory();
      setChatHistory([]);
    } catch (err) {
      alert('Failed to clear chat history.');
    }
  };

  // Handle Admin Status Update
  const handleStatusChange = async (appId, newStatus) => {
    try {
      setUpdatingAppId(appId);
      const res = await updateApplicationStatus(appId, newStatus);
      if (res && res.data) {
        setApplications((prev) =>
          prev.map((app) => (app.id === appId ? { ...app, status: newStatus } : app))
        );
        // Refresh admin analytics counters
        if (isAdmin) fetchAdminData();
      }
    } catch (err) {
      alert('Failed to update application status: ' + err.message);
    } finally {
      setUpdatingAppId(null);
    }
  };

  // Handle Application Wizard Submit
  const handleWizardSubmit = async (e) => {
    e.preventDefault();
    if (!appForm.declaration_accepted) {
      alert('Please accept the accuracy declaration before submitting.');
      return;
    }

    try {
      setIsSubmittingApp(true);
      const res = await submitCertificationApplication({
        company_name: appForm.company_name,
        target_is_number: appForm.target_is_number,
        product_details: appForm.product_details,
        factory_address: appForm.factory_address,
        contact_person: appForm.contact_person,
        contact_phone: appForm.contact_phone,
        production_capacity: appForm.production_capacity,
        test_facilities: appForm.test_facilities,
      });

      if (res && res.data) {
        setAppSuccessMessage('Your certification application has been registered successfully!');
        setApplications((prev) => [res.data, ...prev]);
        setTimeout(() => {
          setIsAppWizardOpen(false);
          setWizardStep(1);
          setAppSuccessMessage(null);
          setActiveTab('applications');
        }, 1500);
      }
    } catch (err) {
      alert('Failed to submit application: ' + err.message);
    } finally {
      setIsSubmittingApp(false);
    }
  };

  // Filtered Saved Standards
  const filteredSaved = useMemo(() => {
    return savedStandards.filter((std) => {
      const matchSearch =
        !savedSearchQuery.trim() ||
        std.is_number.toLowerCase().includes(savedSearchQuery.toLowerCase()) ||
        std.title.toLowerCase().includes(savedSearchQuery.toLowerCase()) ||
        std.description.toLowerCase().includes(savedSearchQuery.toLowerCase());
      const matchCat =
        savedCategoryFilter === 'All' || std.category === savedCategoryFilter;
      return matchSearch && matchCat;
    });
  }, [savedStandards, savedSearchQuery, savedCategoryFilter]);

  // Unique categories of saved standards
  const savedCategories = useMemo(() => {
    const cats = new Set(savedStandards.map((s) => s.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [savedStandards]);

  // Filtered Applications for display
  const filteredApplications = useMemo(() => {
    if (appStatusFilter === 'All') return applications;
    return applications.filter((a) => a.status === appStatusFilter);
  }, [applications, appStatusFilter]);

  // Filtered Users for Admin
  const filteredAdminUsers = useMemo(() => {
    return adminUsers.filter((u) => {
      if (!userSearchQuery.trim()) return true;
      const q = userSearchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [adminUsers, userSearchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Top Banner / User Greeting */}
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white pt-10 pb-12 px-4 border-b border-navy-800 shadow-md">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* User Details */}
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                  isAdmin 
                    ? 'bg-saffron-500 text-navy-950 shadow-sm' 
                    : isManufacturer 
                    ? 'bg-indigo-500 text-white shadow-sm' 
                    : 'bg-emerald-500 text-white shadow-sm'
                }`}>
                  {isAdmin ? 'BIS Administrator' : isManufacturer ? 'Industry Manufacturer' : 'Citizen / Consumer'}
                </span>
                <span className="text-xs text-slate-400">ID: #{user?.id || '—'}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome back, {user?.name || 'User'}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm font-mono">
                {user?.email}
              </p>
            </div>

            {/* Quick Action Button */}
            <div className="flex items-center gap-3 self-start md:self-auto">
              {!isAdmin && (
                <Button
                  variant="saffron"
                  onClick={() => {
                    setWizardStep(1);
                    setIsAppWizardOpen(true);
                  }}
                  className="text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Apply for BIS Certification</span>
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => navigate('/certifications')}
                className="text-xs sm:text-sm border-slate-600 text-white hover:bg-navy-800"
              >
                Verify a License
              </Button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-8">
            <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold text-slate-400">Bookmarked Standards</p>
              <p className="text-xl font-extrabold text-white mt-0.5">{savedStandards.length}</p>
            </div>
            <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold text-slate-400">AI Inquiries Logged</p>
              <p className="text-xl font-extrabold text-white mt-0.5">{chatHistory.length}</p>
            </div>
            {isAdmin ? (
              <>
                <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold text-slate-400">Platform Users</p>
                  <p className="text-xl font-extrabold text-saffron-400 mt-0.5">{adminAnalytics?.totals?.users || adminUsers.length || '—'}</p>
                </div>
                <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold text-slate-400">Pending Applications</p>
                  <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{applications.filter(a => a.status === 'Pending').length}</p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold text-slate-400">Applications Submitted</p>
                  <p className="text-xl font-extrabold text-white mt-0.5">{applications.length}</p>
                </div>
                <div className="bg-navy-800/60 border border-navy-700/80 rounded-xl p-3.5 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold text-slate-400">Active Licenses</p>
                  <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{applications.filter(a => a.status === 'Approved').length}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Dashboard Workspace */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto text-xs sm:text-sm font-bold">
          {/* Universal tabs */}
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'bookmarks'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Standards</span>
            <span className={`text-xs px-1.5 py-0.2 rounded-full ${
              activeTab === 'bookmarks' ? 'bg-navy-800 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {savedStandards.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chat-history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'chat-history'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>AI Inquiry History</span>
            <span className={`text-xs px-1.5 py-0.2 rounded-full ${
              activeTab === 'chat-history' ? 'bg-navy-800 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {chatHistory.length}
            </span>
          </button>

          {/* User / Manufacturer Applications Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'applications'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>{isAdmin ? 'All Applications' : 'My BIS Applications'}</span>
            <span className={`text-xs px-1.5 py-0.2 rounded-full ${
              activeTab === 'applications' ? 'bg-navy-800 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {applications.length}
            </span>
          </button>

          {/* Admin Exclusive Tabs */}
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-saffron-500" />
                <span>Admin Analytics</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('admin-users')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'admin-users'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
                }`}
              >
                <Users className="w-4 h-4 text-saffron-500" />
                <span>User Directory</span>
                <span className={`text-xs px-1.5 py-0.2 rounded-full ${
                  activeTab === 'admin-users' ? 'bg-navy-800 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {adminUsers.length}
                </span>
              </button>
            </>
          )}
        </div>

        {/* =====================================================================
           TAB 1: SAVED STANDARDS (BOOKMARKS)
           ===================================================================== */}
        {activeTab === 'bookmarks' && (
          <div className="mt-6 space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={savedSearchQuery}
                  onChange={(e) => setSavedSearchQuery(e.target.value)}
                  placeholder="Filter your bookmarked standards..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-navy-600 focus:outline-none"
                />
              </div>

              {savedCategories.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                  {savedCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSavedCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                        savedCategoryFilter === cat
                          ? 'bg-navy-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Saved Standards Grid */}
            {isLoadingSaved ? (
              <div className="text-center py-12 text-slate-500 text-xs">Loading saved standards...</div>
            ) : filteredSaved.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-saffron-50 text-saffron-600 flex items-center justify-center mx-auto shadow-inner">
                  <Bookmark className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-navy-950">No Saved Standards Yet</h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Browse through Indian Standards Knowledge Base and click the bookmark icon to keep quick access to relevant standards here.
                </p>
                <Button variant="primary" onClick={() => navigate('/standards')} className="text-xs">
                  Browse Standards
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredSaved.map((std) => (
                  <div
                    key={std.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-navy-300 transition-all p-5 flex flex-col justify-between shadow-xs hover:shadow-md space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-extrabold text-navy-900 bg-navy-50 px-2.5 py-1 rounded border border-navy-200">
                          {std.is_number}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {std.category}
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-navy-950 leading-snug">
                        {std.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                        {std.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setSelectedStandardId(std.id);
                            setIsDetailModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-navy-900 border-navy-200"
                        >
                          View Specs
                        </Button>

                        <button
                          type="button"
                          onClick={() => handleToggleCompare(std)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded border transition-colors flex items-center gap-1 ${
                            comparedStandards.some((s) => s.id === std.id)
                              ? 'bg-saffron-50 border-saffron-300 text-saffron-700'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Scale className="w-3 h-3" />
                          <span>{comparedStandards.some((s) => s.id === std.id) ? 'Compared' : 'Compare'}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => navigate(`/chat?prompt=${encodeURIComponent(`Explain key requirements and testing procedures for ${std.is_number} (${std.title})`)}`)}
                          className="text-[11px] text-navy-800 hover:text-saffron-600 flex items-center gap-1 font-bold"
                        >
                          <Sparkles className="w-3 h-3 text-saffron-500" />
                          <span>Ask AI</span>
                        </Button>

                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(std.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
           TAB 2: AI INQUIRY HISTORY
           ===================================================================== */}
        {activeTab === 'chat-history' && (
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <div>
                <h3 className="text-sm font-bold text-navy-950">AI Consultation Log</h3>
                <p className="text-xs text-slate-500">Record of natural language questions submitted to BIS Sahayak AI</p>
              </div>
              {chatHistory.length > 0 && (
                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleClearHistory}
                  className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear History</span>
                </Button>
              )}
            </div>

            {isLoadingHistory ? (
              <div className="text-center py-12 text-slate-500 text-xs">Loading inquiry history...</div>
            ) : chatHistory.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-navy-950">No AI Questions Yet</h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Ask the RAG-powered AI Assistant any technical question about standards, conformity assessment, and safety criteria.
                </p>
                <Button variant="primary" onClick={() => navigate('/chat')} className="text-xs flex items-center gap-1.5 mx-auto">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open AI Assistant</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {chatHistory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-navy-300 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-saffron-500/20 text-saffron-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          Q
                        </div>
                        <h4 className="text-sm font-bold text-navy-950">
                          {item.question}
                        </h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>

                    <div className="pl-8 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 line-clamp-3">
                      {item.answer}
                    </div>

                    <div className="pl-8 flex items-center justify-between gap-2 pt-1 flex-wrap">
                      {item.cited_standard_ids && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <FileText className="w-3.5 h-3.5 text-saffron-500" />
                          <span>Cited Standards included</span>
                        </div>
                      )}

                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => navigate(`/chat?prompt=${encodeURIComponent(item.question)}`)}
                        className="text-xs font-bold text-navy-900 hover:text-saffron-600 flex items-center gap-1"
                      >
                        <span>Resume in Chat</span>
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
           TAB 3: MY CERTIFICATION APPLICATIONS
           ===================================================================== */}
        {activeTab === 'applications' && (
          <div className="mt-6 space-y-6">
            {/* Header / Filter Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Filter Status:</span>
                {['All', 'Pending', 'Under Review', 'Approved', 'Rejected'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAppStatusFilter(status)}
                    className={`text-xs px-3 py-1 rounded-lg font-semibold transition-colors ${
                      appStatusFilter === status
                        ? 'bg-navy-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {!isAdmin && (
                <Button
                  variant="saffron"
                  size="sm"
                  onClick={() => {
                    setWizardStep(1);
                    setIsAppWizardOpen(true);
                  }}
                  className="text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Application</span>
                </Button>
              )}
            </div>

            {/* Applications List */}
            {isLoadingApps ? (
              <div className="text-center py-12 text-slate-500 text-xs">Loading certification applications...</div>
            ) : filteredApplications.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <FileCheck className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-navy-950">No Applications Found</h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {isAdmin
                    ? 'No manufacturer applications match the selected status.'
                    : 'You haven\'t submitted any BIS certification applications yet.'}
                </p>
                {!isAdmin && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setWizardStep(1);
                      setIsAppWizardOpen(true);
                    }}
                    className="text-xs"
                  >
                    Start New Application
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map((app) => {
                  const isPending = app.status === 'Pending';
                  const isUnderReview = app.status === 'Under Review';
                  const isApproved = app.status === 'Approved';
                  const isRejected = app.status === 'Rejected';

                  return (
                    <div
                      key={app.id}
                      className={`bg-white rounded-2xl border p-5 sm:p-6 transition-all shadow-xs space-y-4 ${
                        isApproved
                          ? 'border-emerald-200 bg-emerald-50/10'
                          : isRejected
                          ? 'border-rose-200 bg-rose-50/10'
                          : isUnderReview
                          ? 'border-blue-200 bg-blue-50/10'
                          : 'border-amber-200 bg-amber-50/10'
                      }`}
                    >
                      {/* Application Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border">
                              APP #{app.id}
                            </span>
                            <span className="font-mono text-xs font-bold text-navy-900 bg-saffron-50 border border-saffron-200 px-2 py-0.5 rounded">
                              {app.target_is_number}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              Submitted: {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold text-navy-950">
                            {app.company_name}
                          </h4>
                          {isAdmin && app.applicant_name && (
                            <p className="text-xs text-slate-500">
                              Applicant: <strong className="text-slate-800">{app.applicant_name}</strong> ({app.applicant_email})
                            </p>
                          )}
                        </div>

                        {/* Status Badge or Admin Updater */}
                        <div className="flex items-center gap-2">
                          {isAdmin ? (
                            <div className="flex items-center gap-2 bg-white p-1 rounded-xl border shadow-xs">
                              <span className="text-[10px] font-bold text-slate-500 pl-2">Status:</span>
                              <select
                                value={app.status}
                                disabled={updatingAppId === app.id}
                                onChange={(e) => handleStatusChange(app.id, e.target.value)}
                                className="text-xs font-bold px-2.5 py-1 rounded-lg border-0 bg-slate-100 text-navy-950 focus:ring-1 focus:ring-navy-600"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </div>
                          ) : (
                            <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 ${
                              isApproved
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : isRejected
                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                : isUnderReview
                                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}>
                              {isApproved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                              {isUnderReview && <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />}
                              {isPending && <Clock className="w-3.5 h-3.5 text-amber-600" />}
                              {isRejected && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                              <span>{app.status}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 4-Stage Visual Progress Timeline */}
                      <div className="py-2">
                        <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold text-slate-600">
                          <div className="space-y-1">
                            <div className="h-1.5 rounded-full bg-emerald-500" />
                            <span>1. Submitted</span>
                          </div>
                          <div className="space-y-1">
                            <div className={`h-1.5 rounded-full ${
                              isUnderReview || isApproved ? 'bg-blue-500' : 'bg-slate-200'
                            }`} />
                            <span>2. Doc Review</span>
                          </div>
                          <div className="space-y-1">
                            <div className={`h-1.5 rounded-full ${
                              isApproved ? 'bg-emerald-500' : isUnderReview ? 'bg-blue-400 animate-pulse' : 'bg-slate-200'
                            }`} />
                            <span>3. Lab Testing</span>
                          </div>
                          <div className="space-y-1">
                            <div className={`h-1.5 rounded-full ${
                              isApproved ? 'bg-emerald-600' : isRejected ? 'bg-rose-500' : 'bg-slate-200'
                            }`} />
                            <span>4. {isRejected ? 'Rejected' : 'License Grant'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Product & Scope Details */}
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs text-slate-700 space-y-1">
                        <p className="font-semibold text-slate-900">Product & Conformity Scope:</p>
                        <p className="whitespace-pre-line text-slate-600 leading-relaxed font-sans">
                          {app.product_details}
                        </p>
                      </div>

                      {/* Footer Info & Actions */}
                      <div className="flex items-center justify-between text-xs pt-1 flex-wrap gap-2">
                        <p className="text-slate-500 text-[11px]">
                          {isApproved && '🎉 Congratulations! Conformity license granted. Official CM/L license will be issued by regional branch.'}
                          {isUnderReview && '🔍 Application under preliminary scrutiny by BIS technical officer.'}
                          {isPending && '⏳ Awaiting officer assignment for initial document review.'}
                          {isRejected && '⚠️ Application did not fulfill conformity testing criteria. You may resubmit after rectifying findings.'}
                        </p>

                        {app.standard_id && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStandardId(app.standard_id);
                              setIsDetailModalOpen(true);
                            }}
                            className="text-xs font-bold text-navy-800 hover:text-saffron-600 inline-flex items-center gap-1"
                          >
                            <span>Inspect Target IS Specs</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
           TAB 4: ADMIN ANALYTICS & SYSTEM HEALTH (Admin Only)
           ===================================================================== */}
        {isAdmin && activeTab === 'analytics' && adminAnalytics && (
          <div className="mt-6 space-y-6">
            {/* Live Totals Counter Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Total IS Standards</p>
                <p className="text-2xl font-extrabold text-navy-950 mt-1">{adminAnalytics.totals?.standards || 15}</p>
                <p className="text-[10px] text-emerald-600 font-semibold mt-1">✓ Active in Registry</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Registered Users</p>
                <p className="text-2xl font-extrabold text-navy-950 mt-1">{adminAnalytics.totals?.users || adminUsers.length}</p>
                <p className="text-[10px] text-indigo-600 font-semibold mt-1">Multi-Role Auth</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-slate-500">AI Queries Processed</p>
                <p className="text-2xl font-extrabold text-navy-950 mt-1">{adminAnalytics.totals?.chatQueries || 0}</p>
                <p className="text-[10px] text-saffron-600 font-semibold mt-1">⚡ RAG Engine Live</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Active Certifications</p>
                <p className="text-2xl font-extrabold text-navy-950 mt-1">{adminAnalytics.totals?.certifications || 11}</p>
                <p className="text-[10px] text-emerald-600 font-semibold mt-1">ISI & CRS Licences</p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Pending Applications</p>
                <p className="text-2xl font-extrabold text-saffron-600 mt-1">{adminAnalytics.totals?.applications || applications.length}</p>
                <p className="text-[10px] text-slate-500 font-semibold mt-1">Manufacturer Pipeline</p>
              </div>
            </div>

            {/* Two Column Layout: Top Standards + Role Distribution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Top Searched Standards */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-navy-950 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-saffron-500" />
                    <span>Most Consulted Indian Standards</span>
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">Popularity</span>
                </div>

                <div className="space-y-3">
                  {(adminAnalytics.topStandards || []).map((std, idx) => (
                    <div key={std.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-mono text-navy-900">
                          {idx + 1}. {std.is_number}
                        </span>
                        <span className="text-slate-500">{std.search_count || 12 - idx * 2} inquiries</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-navy-800 to-saffron-500"
                          style={{ width: `${Math.max(20, 100 - idx * 18)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{std.title}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* User Roles Breakdown & System Health */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <h4 className="text-sm font-extrabold text-navy-950 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" />
                  <span>Platform Stakeholders Breakdown</span>
                </h4>

                <div className="grid grid-cols-3 gap-3 text-center text-xs">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    <p className="font-extrabold text-emerald-800 text-lg">
                      {adminUsers.filter((u) => u.role === 'public').length || 1}
                    </p>
                    <p className="text-emerald-700 font-bold mt-0.5">Citizens</p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                    <p className="font-extrabold text-indigo-800 text-lg">
                      {adminUsers.filter((u) => u.role === 'manufacturer').length || 1}
                    </p>
                    <p className="text-indigo-700 font-bold mt-0.5">Manufacturers</p>
                  </div>
                  <div className="bg-saffron-50 border border-saffron-200 rounded-xl p-3">
                    <p className="font-extrabold text-saffron-800 text-lg">
                      {adminUsers.filter((u) => u.role === 'admin').length || 1}
                    </p>
                    <p className="text-saffron-700 font-bold mt-0.5">BIS Admins</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-700 mb-2">System Service Health</p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        SQLite 3 Standards Database
                      </span>
                      <strong className="text-emerald-700 font-mono text-[11px]">ONLINE (0.2ms)</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        RAG AI Embeddings & Search Engine
                      </span>
                      <strong className="text-emerald-700 font-mono text-[11px]">ACTIVE</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        JWT Cryptographic Auth Service
                      </span>
                      <strong className="text-emerald-700 font-mono text-[11px]">READY</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
           TAB 5: USER DIRECTORY (Admin Only)
           ===================================================================== */}
        {isAdmin && activeTab === 'admin-users' && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search users by name, email, or role..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-navy-600 focus:outline-none"
                />
              </div>

              <span className="text-xs font-bold text-slate-500">
                Total Registered: {filteredAdminUsers.length}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                  <tr>
                    <th className="px-5 py-3.5">User ID</th>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email Address</th>
                    <th className="px-5 py-3.5">System Role</th>
                    <th className="px-5 py-3.5">Joined Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdminUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-slate-500 font-bold">#{u.id}</td>
                      <td className="px-5 py-3.5 font-bold text-navy-950">{u.name}</td>
                      <td className="px-5 py-3.5 text-slate-600 font-mono">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-saffron-100 text-saffron-800 border border-saffron-200'
                            : u.role === 'manufacturer'
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Active'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* =======================================================================
         MODAL: 4-STEP "APPLY FOR BIS CERTIFICATION" WIZARD
         ======================================================================= */}
      {isAppWizardOpen && (
        <Modal
          isOpen={isAppWizardOpen}
          onClose={() => {
            if (!isSubmittingApp) setIsAppWizardOpen(false);
          }}
          maxWidth="max-w-2xl"
          title={
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-saffron-500" />
              <span className="font-bold text-navy-950">Application for BIS Product Certification</span>
            </div>
          }
        >
          {appSuccessMessage ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-extrabold text-navy-950">Application Registered!</h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                {appSuccessMessage} You can track the evaluation stages directly from the "My BIS Applications" tab on your dashboard.
              </p>
            </div>
          ) : (
            <form onSubmit={handleWizardSubmit} className="space-y-6 pt-2 text-xs">
              {/* Wizard Steps Indicator */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                {[
                  { step: 1, label: 'Company Profile' },
                  { step: 2, label: 'Product & Standard' },
                  { step: 3, label: 'QC & Testing' },
                  { step: 4, label: 'Review & Submit' },
                ].map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setWizardStep(item.step)}
                    className={`flex items-center gap-1.5 font-bold transition-colors ${
                      wizardStep === item.step
                        ? 'text-navy-950'
                        : wizardStep > item.step
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      wizardStep === item.step
                        ? 'bg-navy-900 text-white'
                        : wizardStep > item.step
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {item.step}
                    </span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* STEP 1: Company Profile */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Company / Enterprise Legal Name *</label>
                    <input
                      type="text"
                      required
                      value={appForm.company_name}
                      onChange={(e) => setAppForm({ ...appForm, company_name: e.target.value })}
                      placeholder="e.g. Acme Industrial Electricals Pvt. Ltd."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Manufacturing Plant / Factory Address *</label>
                    <textarea
                      rows={2}
                      required
                      value={appForm.factory_address}
                      onChange={(e) => setAppForm({ ...appForm, factory_address: e.target.value })}
                      placeholder="Enter full physical address of the manufacturing unit..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Authorized Contact Person *</label>
                      <input
                        type="text"
                        required
                        value={appForm.contact_person}
                        onChange={(e) => setAppForm({ ...appForm, contact_person: e.target.value })}
                        placeholder="e.g. Ramesh Chandra (Quality Head)"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Contact Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={appForm.contact_phone}
                        onChange={(e) => setAppForm({ ...appForm, contact_phone: e.target.value })}
                        placeholder="+91-9876543210"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Product & Standard */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Indian Standard (IS Code) *</label>
                    <select
                      value={appForm.target_is_number}
                      onChange={(e) => setAppForm({ ...appForm, target_is_number: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs font-mono font-bold"
                    >
                      {availableStandards.map((std) => (
                        <option key={std.id} value={std.is_number}>
                          {std.is_number} — {std.title} ({std.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Product Description & Technical Specifications *</label>
                    <textarea
                      rows={3}
                      required
                      value={appForm.product_details}
                      onChange={(e) => setAppForm({ ...appForm, product_details: e.target.value })}
                      placeholder="Describe the product model, ratings, intended application, and conforming parameters..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Monthly Production Capacity</label>
                    <input
                      type="text"
                      value={appForm.production_capacity}
                      onChange={(e) => setAppForm({ ...appForm, production_capacity: e.target.value })}
                      placeholder="e.g. 25,000 units / month"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: QC & Testing Capabilities */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">In-House Laboratory & Test Equipment *</label>
                    <textarea
                      rows={3}
                      required
                      value={appForm.test_facilities}
                      onChange={(e) => setAppForm({ ...appForm, test_facilities: e.target.value })}
                      placeholder="List available in-house testing equipment (e.g. High Voltage Tester, Tensile Gauge, Spectrometer, Moisture Chamber)..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-navy-600 focus:outline-none text-xs"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <p className="font-bold text-slate-800 text-xs">Quality Assurance Checklist:</p>
                    <label className="flex items-center gap-2 text-slate-600">
                      <input type="checkbox" defaultChecked className="rounded text-navy-900" />
                      <span>Calibrated measuring instruments with NABL trace certificates</span>
                    </label>
                    <label className="flex items-center gap-2 text-slate-600">
                      <input type="checkbox" defaultChecked className="rounded text-navy-900" />
                      <span>Qualified Quality Control Manager on site</span>
                    </label>
                    <label className="flex items-center gap-2 text-slate-600">
                      <input type="checkbox" defaultChecked className="rounded text-navy-900" />
                      <span>Standard batch testing records maintained for 3+ years</span>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 4: Review & Submit */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <h5 className="font-bold text-navy-950 text-sm">Application Summary Preview</h5>
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div>
                        <span className="text-slate-500">Applicant Company:</span>
                        <p className="font-bold text-navy-900">{appForm.company_name}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Target Standard:</span>
                        <p className="font-bold font-mono text-navy-900">{appForm.target_is_number}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Contact:</span>
                        <p className="font-bold text-navy-900">{appForm.contact_person} ({appForm.contact_phone})</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Capacity:</span>
                        <p className="font-bold text-navy-900">{appForm.production_capacity || 'Standard scale'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-saffron-50 border border-saffron-200 rounded-xl">
                    <label className="flex items-start gap-2 text-slate-800 text-xs font-semibold">
                      <input
                        type="checkbox"
                        required
                        checked={appForm.declaration_accepted}
                        onChange={(e) => setAppForm({ ...appForm, declaration_accepted: e.target.checked })}
                        className="mt-0.5 rounded text-navy-900"
                      />
                      <span>
                        I hereby declare that all technical specifications and factory details provided are true and accurate in accordance with the Bureau of Indian Standards Act, 2016.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Modal Navigation Buttons */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                {wizardStep > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setWizardStep(wizardStep - 1)}
                    className="text-xs"
                  >
                    Back
                  </Button>
                ) : (
                  <div />
                )}

                {wizardStep < 4 ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setWizardStep(wizardStep + 1)}
                    className="text-xs"
                  >
                    Next Step →
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="saffron"
                    disabled={isSubmittingApp || !appForm.declaration_accepted}
                    className="text-xs font-bold"
                  >
                    {isSubmittingApp ? 'Submitting Application...' : 'Submit Application to BIS'}
                  </Button>
                )}
              </div>
            </form>
          )}
        </Modal>
      )}

      {/* =======================================================================
         MODAL: STANDARD DETAIL SPECIFICATIONS
         ======================================================================= */}
      {isDetailModalOpen && (
        <StandardDetailModal
          standardId={selectedStandardId}
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedStandardId(null);
          }}
          isBookmarked={isBookmarked(selectedStandardId)}
          onToggleBookmark={async (id) => {
            await toggleBookmark(id);
            fetchSaved();
          }}
        />
      )}

      {/* =======================================================================
         MODAL: STANDARDS COMPARISON
         ======================================================================= */}
      {isCompareModalOpen && (
        <StandardsCompareModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          standards={comparedStandards}
          onRemove={(id) => setComparedStandards((prev) => prev.filter((s) => s.id !== id))}
        />
      )}

      {/* Floating comparison dock */}
      <StandardsCompareDock
        comparedStandards={comparedStandards}
        onRemove={(id) => setComparedStandards((prev) => prev.filter((s) => s.id !== id))}
        onClearAll={() => setComparedStandards([])}
        onOpenModal={() => setIsCompareModalOpen(true)}
      />
    </div>
  );
}
