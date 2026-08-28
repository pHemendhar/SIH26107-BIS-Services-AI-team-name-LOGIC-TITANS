import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import StandardsPage from './pages/StandardsPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import CertCheckerPage from './pages/CertCheckerPage.jsx';
import ComplianceCheckPage from './pages/ComplianceCheckPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-saffron-100 selection:text-navy-900">
          <Navbar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/standards" element={<StandardsPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/certifications" element={<CertCheckerPage />} />
            <Route path="/compliance" element={<ComplianceCheckPage />} />
            <Route 
              path="/dashboard" 

              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  </LanguageProvider>
  );
}

