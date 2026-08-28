import React from 'react';
import { Bot, Sparkles, Download, Trash2, Menu, ShieldCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Chat Header Component with GovTech Status Indicators and Quick Action Buttons
 */
export default function ChatHeader({
  onToggleSidebar,
  onClearChat,
  onExportChat,
  standardContext,
  messageCount = 0,
}) {
  return (
    <div className="w-full bg-white/95 backdrop-blur border-b border-slate-200/90 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-10 shadow-xs">
      {/* Left Branding & Mobile Toggle */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-navy-900 hover:bg-slate-100 transition-colors"
          title="Toggle conversation list"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl gov-gradient-navy flex items-center justify-center text-white shadow-sm flex-shrink-0">
            <Bot className="w-5 h-5 text-saffron-400" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-navy-900 truncate">
                BIS Sahayak AI
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live RAG Grounding
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate hidden xs:block">
              Official Indian Standards & Certification Assistant
            </p>
          </div>
        </div>
      </div>

      {/* Right Action Tools */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        {/* Link to Standards Directory */}
        <Link
          to="/standards"
          className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-navy-900 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-lg transition-colors"
        >
          <span>Browse Standards</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </Link>

        {/* Export Transcript */}
        {messageCount > 0 && onExportChat && (
          <button
            type="button"
            onClick={onExportChat}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-navy-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
            title="Download conversation transcript as Markdown"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export</span>
          </button>
        )}

        {/* Clear Chat */}
        {messageCount > 0 && onClearChat && (
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50/70 hover:bg-rose-100 border border-rose-200 px-2.5 py-1.5 rounded-lg transition-colors"
            title="Clear current conversation"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}
      </div>
    </div>
  );
}
