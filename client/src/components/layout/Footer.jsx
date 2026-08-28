import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, ExternalLink, Heart, AlertCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800 mt-auto">
      {/* Tricolor Aesthetic Accent Line */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#FF9933]"></div>
        <div className="flex-1 bg-white"></div>
        <div className="flex-1 bg-[#138808]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Brand & Purpose */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-navy-800 border border-navy-700 flex items-center justify-center text-white">
                <Shield className="w-5 h-5 text-saffron-400" />
              </div>
              <span className="font-extrabold text-white text-lg tracking-tight">
                BIS Sahayak
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-Powered Intelligent Knowledge Assistant for Bureau of Indian Standards (BIS) codes, conformity assessment, ISI marks, and product compliance workflows.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-800 text-[11px] text-saffron-300 border border-navy-700">
              <Sparkles className="w-3.5 h-3.5" />
              Grounded Retrieval-Augmented AI
            </div>
          </div>

          {/* Column 2: Quick Features */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
              Core Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/standards" className="text-slate-400 hover:text-saffron-400 transition-colors">
                  Standards Search Engine
                </Link>
              </li>
              <li>
                <Link to="/chat" className="text-slate-400 hover:text-saffron-400 transition-colors">
                  AI Compliance Assistant
                </Link>
              </li>
              <li>
                <Link to="/certifications" className="text-slate-400 hover:text-saffron-400 transition-colors">
                  ISI / CRS License Checker
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-400 hover:text-saffron-400 transition-colors">
                  Manufacturer Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Standards Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
              Top IS Domains
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>• Electrical Safety & Appliances (IS 1293, IS 302)</li>
              <li>• Drinking Water & Food Safety (IS 10500, IS 14543)</li>
              <li>• Concrete & Steel Reinforcement (IS 456, IS 1786)</li>
              <li>• Toy Safety Mandatory Norms (IS 9873)</li>
              <li>• Compulsory Registration Scheme (IS 13252, IS 16046)</li>
            </ul>
          </div>

          {/* Column 4: Official References */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
              Official Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://www.bis.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-saffron-400 transition-colors inline-flex items-center gap-1"
                >
                  Bureau of Indian Standards <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.manakonline.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-saffron-400 transition-colors inline-flex items-center gap-1"
                >
                  Manakonline Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.crsbis.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-saffron-400 transition-colors inline-flex items-center gap-1"
                >
                  BIS CRS Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Prominent Educational Disclaimer Box */}
        <div className="p-4 rounded-xl bg-navy-800/80 border border-navy-700/80 text-xs text-slate-400 flex items-start gap-3 mb-8">
          <AlertCircle className="w-5 h-5 text-saffron-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-200 block mb-0.5">
              Educational & Academic Demo Project Disclaimer
            </span>
            <p className="leading-relaxed">
              <strong>BIS Sahayak</strong> is a student final-year / capstone project developed for educational and technology demonstration purposes. It is <em>not</em> an official Government of India or Bureau of Indian Standards website. For legally binding standards purchases, formal ISI license applications, and authorized Gazette orders, please consult <a href="https://www.bis.gov.in" target="_blank" rel="noreferrer" className="text-saffron-400 underline">bis.gov.in</a>.
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-navy-800/80 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} BIS Sahayak. Built with modern GovTech standards & RAG AI.</p>
        </div>
      </div>
    </footer>
  );
}
