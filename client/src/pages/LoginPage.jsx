import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../hooks/useAuth.js';
import { 
  Shield, 
  Lock, 
  Mail, 
  User, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Building2, 
  UserCheck, 
  ArrowRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

export default function LoginPage() {
  const { login, signup, quickLogin, isAuthenticated, user, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if routed with initial mode or redirected from a protected route
  const from = location.state?.from?.pathname || '/dashboard';
  const initialMode = location.pathname === '/signup' ? 'signup' : 'login';

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Form states
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'public',
  });

  // Sync mode if path changes
  useEffect(() => {
    if (location.pathname === '/signup') {
      setMode('signup');
    } else if (location.pathname === '/login') {
      setMode('login');
    }
  }, [location.pathname]);

  // If already authenticated and not actively signing in, redirect
  useEffect(() => {
    if (isAuthenticated && !isSubmitting && !demoLoadingRole) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from, isSubmitting, demoLoadingRole]);

  // Handle Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!loginForm.email.trim() || !loginForm.password) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(loginForm.email, loginForm.password);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(`Welcome back, ${result.user.name}!`);
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 500);
    } else {
      setErrorMessage(result.error || 'Authentication failed. Please check your credentials.');
    }
  };

  // Handle Signup submission
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!signupForm.name.trim()) {
      setErrorMessage('Please enter your full name or company name.');
      return;
    }
    if (!signupForm.email.trim()) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (signupForm.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsSubmitting(true);
    const result = await signup(signupForm);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(`Account created successfully! Welcome, ${result.user.name}.`);
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 500);
    } else {
      setErrorMessage(result.error || 'Failed to create account. Email may already be in use.');
    }
  };

  // Handle 1-Click Quick Demo Login
  const handleQuickDemoLogin = async (roleKey) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setDemoLoadingRole(roleKey);

    const demo = DEMO_USERS[roleKey];
    setLoginForm({
      email: demo.email,
      password: demo.password,
    });

    const result = await quickLogin(roleKey);
    setDemoLoadingRole(null);

    if (result.success) {
      setSuccessMessage(`Signed in as ${demo.name} (${demo.badge})`);
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 400);
    } else {
      setErrorMessage(result.error || 'Could not sign in with demo credentials.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full space-y-8">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gov-gradient-navy text-white shadow-md mb-2">
            <Shield className="w-8 h-8 text-saffron-400" />
          </div>
          <h1 className="text-3xl font-black text-navy-900 tracking-tight">
            BIS Sahayak Authentication Portal
          </h1>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            Secure single-sign-on access for Indian Standards search, AI compliance assistant, and certification tracking.
          </p>
        </div>

        {/* 1-Click Demo Personas Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-saffron-500 fill-saffron-500" />
              <h2 className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                Instant 1-Click Demo Login Personas
              </h2>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Click any role to test instant authenticated workflows
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Admin Demo Card */}
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin')}
              disabled={isSubmitting || !!demoLoadingRole}
              className="p-3 rounded-xl border border-saffron-200 bg-saffron-50/50 hover:bg-saffron-100/70 hover:border-saffron-400 transition-all text-left group flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-saffron-500 text-white shadow-xs">
                    Gov Admin
                  </span>
                  {demoLoadingRole === 'admin' && (
                    <div className="w-3.5 h-3.5 border-2 border-saffron-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
                <div className="font-bold text-navy-900 text-xs group-hover:text-saffron-700">
                  BIS Administrator
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  Analytics, user oversight & standard registry CRUD.
                </p>
              </div>
              <div className="mt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <span>admin@bis.gov.in</span>
                <ArrowRight className="w-3 h-3 text-saffron-600 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Manufacturer Demo Card */}
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('manufacturer')}
              disabled={isSubmitting || !!demoLoadingRole}
              className="p-3 rounded-xl border border-navy-200 bg-navy-50/40 hover:bg-navy-100/60 hover:border-navy-400 transition-all text-left group flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-navy-800 text-white shadow-xs">
                    Industry
                  </span>
                  {demoLoadingRole === 'manufacturer' && (
                    <div className="w-3.5 h-3.5 border-2 border-navy-800 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
                <div className="font-bold text-navy-900 text-xs group-hover:text-navy-700">
                  Tata Steel Ltd.
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  Submit & track ISI certification compliance applications.
                </p>
              </div>
              <div className="mt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <span>manufacturer@tata.com</span>
                <ArrowRight className="w-3 h-3 text-navy-800 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Citizen Demo Card */}
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('public')}
              disabled={isSubmitting || !!demoLoadingRole}
              className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-100/60 hover:border-emerald-400 transition-all text-left group flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-600 text-white shadow-xs">
                    Public
                  </span>
                  {demoLoadingRole === 'public' && (
                    <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
                <div className="font-bold text-navy-900 text-xs group-hover:text-emerald-700">
                  Priya Sharma
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  Ask AI questions, save bookmarks & verify ISI marks.
                </p>
              </div>
              <div className="mt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <span>citizen@example.com</span>
                <ArrowRight className="w-3 h-3 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>

        {/* Main Auth Form Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden max-w-md mx-auto w-full">
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-200 bg-slate-50/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'login'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Sign In to Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'signup'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Create New Account
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Status alerts */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{errorMessage}</div>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{successMessage}</div>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="e.g. citizen@example.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !!demoLoadingRole}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white gov-gradient-navy hover:opacity-95 shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-saffron-400" />
                      Sign In to Sahayak
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* SIGNUP FORM */
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Name / Organization
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Kumar or Acme Industries"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="e.g. user@domain.com"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password (min. 6 characters)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Choose a strong password"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Role & Intended Usage
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label
                      className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer flex flex-col justify-between transition-all ${
                        signupForm.role === 'public'
                          ? 'border-navy-800 bg-navy-50 text-navy-900 ring-1 ring-navy-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="public"
                        checked={signupForm.role === 'public'}
                        onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <User className="w-3.5 h-3.5 text-emerald-600" />
                        Public Citizen
                      </div>
                      <span className="text-[10px] text-slate-500 font-normal">
                        Consumer search & AI assistant queries
                      </span>
                    </label>

                    <label
                      className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer flex flex-col justify-between transition-all ${
                        signupForm.role === 'manufacturer'
                          ? 'border-navy-800 bg-navy-50 text-navy-900 ring-1 ring-navy-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="manufacturer"
                        checked={signupForm.role === 'manufacturer'}
                        onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <Building2 className="w-3.5 h-3.5 text-navy-800" />
                        Manufacturer
                      </div>
                      <span className="text-[10px] text-slate-500 font-normal">
                        Industry compliance & license tracking
                      </span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !!demoLoadingRole}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white gov-gradient-navy hover:opacity-95 shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Create Account
                    </>
                  )}
                </button>
              </form>
            )}

            {/* GovTech Security Note */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-[11px] text-slate-500">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>JWT Encrypted Session</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-navy-700" />
                <span>Bcrypt Password Security</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link
            to="/"
            className="text-xs font-bold text-slate-600 hover:text-navy-900 transition-colors inline-flex items-center gap-1"
          >
            ← Back to BIS Sahayak Homepage
          </Link>
        </div>

      </div>
    </div>
  );
}
