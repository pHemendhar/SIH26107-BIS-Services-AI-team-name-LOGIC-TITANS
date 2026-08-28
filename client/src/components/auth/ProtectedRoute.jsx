import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ShieldAlert, ArrowLeft, Lock, UserCheck } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, isAuthenticated, isLoading, role } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-navy-800 animate-spin"></div>
        <p className="text-sm font-semibold text-slate-600">Verifying BIS credentials...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-sm border border-amber-200">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
            Access Restricted (403)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            Permission Required
          </h1>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            Your current account role (<strong className="capitalize text-navy-800">{role}</strong>) does not have authorization to view this section.
          </p>
        </div>

        <div className="p-4 bg-slate-100 rounded-xl text-xs text-slate-700 max-w-md mx-auto text-left space-y-2 border border-slate-200">
          <div className="flex items-center gap-2 font-bold text-navy-900">
            <Lock className="w-4 h-4 text-saffron-600" />
            Required Roles:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allowedRoles.map((r) => (
              <span key={r} className="px-2 py-0.5 bg-white rounded border border-slate-300 font-semibold capitalize text-slate-800">
                {r}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            To access this view, please switch or sign in with an authorized account (e.g. BIS Administrator or Manufacturer).
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/login"
            className="px-4 py-2 bg-navy-800 text-white rounded-lg text-xs font-bold hover:bg-navy-900 shadow-sm transition-all flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4 text-saffron-400" />
            Switch Account
          </Link>
          <Link
            to="/"
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
