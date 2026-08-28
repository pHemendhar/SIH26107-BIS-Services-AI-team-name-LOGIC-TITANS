import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../../hooks/useAuth.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { 
  Shield, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  LayoutDashboard, 
  Menu, 
  X, 
  ExternalLink,
  Lock,
  LogOut,
  User,
  ChevronDown,
  Building2,
  ShieldAlert,
  Zap,
  Bookmark,
  FileCheck,
  Languages,
  ShieldCheck,
} from 'lucide-react';


export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [demoSwitcherOpen, setDemoSwitcherOpen] = useState(false);
  
  const { user, isAuthenticated, role, isAdmin, isManufacturer, logout, quickLogin } = useAuth();
  const { language, setLanguage, t, isHindi } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
        setDemoSwitcherOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setUserDropdownOpen(false);
    setDemoSwitcherOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: isHindi ? 'भारतीय मानक' : 'Standards Search', path: '/standards', icon: Search },
    { name: isHindi ? 'एआई सहायक' : 'AI Assistant', path: '/chat', icon: Sparkles, badge: 'RAG' },
    { name: isHindi ? 'लाइसेंस सत्यापन' : 'License Checker', path: '/certifications', icon: CheckCircle2 },
    { name: isHindi ? 'अनुपालन परीक्षक' : 'Compliance Auditor', path: '/compliance', icon: ShieldCheck, badge: 'Smart' },
    { name: isHindi ? 'डैशबोर्ड' : 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  ];



  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleQuickSwitch = async (roleKey) => {
    await quickLogin(roleKey);
    setUserDropdownOpen(false);
    setDemoSwitcherOpen(false);
  };

  // Helper for role badge styling
  const getRoleBadge = () => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', color: 'bg-saffron-100 text-saffron-800 border-saffron-200' };
      case 'manufacturer':
        return { label: 'Manufacturer', color: 'bg-navy-100 text-navy-800 border-navy-200' };
      case 'public':
      default:
        return { label: 'Citizen', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    }
  };

  const badgeInfo = getRoleBadge();

  return (
    <>
      {/* Top Gov Tricolor & Header Bar */}
      <div className="bg-navy-900 text-slate-300 py-1.5 px-4 text-xs border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-saffron-400">भारत सरकार | Government of India</span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="hidden sm:inline text-slate-400">मानक भवन | Bureau of Indian Standards Knowledge Portal</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              GovTech AI Assistant v1.0
            </span>
            <a 
              href="https://www.bis.gov.in" 
              target="_blank" 
              rel="noreferrer"
              className="text-saffron-400 hover:text-saffron-300 flex items-center gap-1 transition-colors"
            >
              Official BIS Portal <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl gov-gradient-navy flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <Shield className="w-6 h-6 text-saffron-400" />
              </div>
              <div>
                <div className="font-extrabold text-navy-800 text-lg tracking-tight flex items-center gap-1.5">
                  BIS Sahayak
                  <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-saffron-100 text-saffron-700 rounded border border-saffron-200">
                    AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                  Indian Standards Assistant
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                      active
                        ? 'bg-navy-50 text-navy-800 font-bold'
                        : 'text-slate-600 hover:text-navy-800 hover:bg-slate-100'
                    }`}
                  >
                    {Icon && <Icon className={`w-4 h-4 ${active ? 'text-saffron-500' : 'text-slate-400'}`} />}
                    {link.name}
                    {link.badge && (
                      <span className="px-1.5 py-0.2 text-[9px] font-black uppercase bg-emerald-100 text-emerald-700 rounded">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Auth / Action CTA */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated ? (
                /* Authenticated User Menu */
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all focus:outline-none"
                  >
                    <div className="w-8 h-8 rounded-lg bg-navy-800 text-white flex items-center justify-center text-xs font-black shadow-xs">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="text-left hidden xl:block">
                      <div className="text-xs font-bold text-navy-900 leading-tight truncate max-w-[130px]">
                        {user?.name}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded border ${badgeInfo.color}`}>
                          {badgeInfo.label}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50 animate-fadeIn">
                      {/* User Info Header */}
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-xs font-bold text-navy-900 truncate">{user?.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{user?.email}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${badgeInfo.color}`}>
                            Role: {badgeInfo.label}
                          </span>
                        </div>
                      </div>

                      {/* Navigation Links */}
                      <div className="py-1">
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          User Dashboard
                        </Link>
                        <Link
                          to="/standards"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900 transition-colors"
                        >
                          <Bookmark className="w-4 h-4 text-slate-400" />
                          Saved Standards
                        </Link>
                        <Link
                          to="/certifications"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy-900 transition-colors"
                        >
                          <FileCheck className="w-4 h-4 text-slate-400" />
                          License Verification
                        </Link>
                      </div>

                      {/* 1-Click Role Switcher Section */}
                      <div className="pt-1 border-t border-slate-100">
                        <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                          <span>Quick Switch Persona</span>
                          <Zap className="w-3 h-3 text-saffron-500" />
                        </div>
                        <div className="px-2 py-1 space-y-1">
                          <button
                            type="button"
                            onClick={() => handleQuickSwitch('admin')}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-between transition-all ${
                              role === 'admin' ? 'bg-saffron-50 text-saffron-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>🛡️ BIS Admin</span>
                            {role === 'admin' && <span className="text-[9px] text-saffron-600 font-bold">Active</span>}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickSwitch('manufacturer')}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-between transition-all ${
                              role === 'manufacturer' ? 'bg-navy-50 text-navy-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>🏭 Tata Steel (Industry)</span>
                            {role === 'manufacturer' && <span className="text-[9px] text-navy-800 font-bold">Active</span>}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickSwitch('public')}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-between transition-all ${
                              role === 'public' ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>👤 Citizen (Priya)</span>
                            {role === 'public' && <span className="text-[9px] text-emerald-700 font-bold">Active</span>}
                          </button>
                        </div>
                      </div>

                      {/* Logout */}
                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4 text-red-500" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Guest User Actions */
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-navy-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  Sign In
                </Link>
              )}

              {/* Bilingual Language Switcher Toggle */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold shadow-2xs">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    language === 'en' ? 'bg-navy-900 text-white shadow-xs' : 'text-slate-600 hover:text-navy-900'
                  }`}
                  title="English"
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 ${
                    language === 'hi' ? 'bg-saffron-500 text-navy-950 shadow-xs font-extrabold' : 'text-slate-600 hover:text-navy-900'
                  }`}
                  title="हिंदी (Hindi)"
                >
                  <span>हिंदी</span>
                  <span className="text-[10px]">🇮🇳</span>
                </button>
              </div>

              <Link
                to="/chat"
                className="px-4 py-2 rounded-lg text-sm font-bold text-white gov-gradient-navy hover:opacity-95 shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-saffron-400" />
                {isHindi ? 'एआई सहायक' : 'Ask Assistant'}
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center gap-2">
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                  className="px-2 py-0.5 text-[11px] font-bold text-navy-900"
                >
                  {language === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 EN'}
                </button>
              </div>
              <Link
                to="/chat"
                className="p-2 rounded-lg bg-navy-50 text-navy-800 text-xs font-bold flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4 text-saffron-500" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}

                className="p-2 rounded-lg text-slate-600 hover:text-navy-800 hover:bg-slate-100 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-fadeIn">
            {/* Authenticated user mobile card */}
            {isAuthenticated && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-navy-800 text-white flex items-center justify-center text-xs font-black">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-navy-900">{user?.name}</p>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded border ${badgeInfo.color}`}>
                      {badgeInfo.label}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold ${
                    active ? 'bg-navy-50 text-navy-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {Icon && <Icon className={`w-4 h-4 ${active ? 'text-saffron-500' : 'text-slate-400'}`} />}
                    <span>{link.name}</span>
                  </div>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 rounded">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* Quick Demo Switcher on Mobile */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 px-1">
                Quick Demo Personas
              </p>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => handleQuickSwitch('admin')}
                  className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-saffron-200 bg-saffron-50 text-saffron-800 text-center"
                >
                  🛡️ Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSwitch('manufacturer')}
                  className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-navy-200 bg-navy-50 text-navy-900 text-center"
                >
                  🏭 Industry
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSwitch('public')}
                  className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-center"
                >
                  👤 Citizen
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg text-sm font-semibold border border-slate-200 text-slate-700"
                >
                  Sign In to Account
                </Link>
              )}
              <Link
                to="/chat"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg text-sm font-bold text-white gov-gradient-navy flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-saffron-400" />
                Ask AI Assistant
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
