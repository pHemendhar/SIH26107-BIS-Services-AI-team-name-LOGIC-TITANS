import React from 'react';
import { Plus, MessageSquare, Trash2, X, Sparkles, BookOpen, ShieldCheck, Database, Layers } from 'lucide-react';

/**
 * Chat Sidebar for managing conversations & exploring indexed standards
 */
export default function ChatSidebar({
  isOpen,
  onClose,
  sessions = [],
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAllSessions,
}) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-navy-950/40 backdrop-blur-xs z-30 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-72 sm:w-80 bg-white border-r border-slate-200/90 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Top Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy-900 flex items-center justify-center text-white font-bold text-xs">
              IS
            </div>
            <span className="font-extrabold text-sm text-navy-900 tracking-tight">Conversations</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Primary Button */}
        <div className="p-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              if (onClose) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl gov-gradient-navy text-white text-xs font-bold shadow-sm hover:shadow-md hover:brightness-110 active:scale-[0.99] transition-all"
          >
            <Plus className="w-4 h-4 text-saffron-400" />
            <span>Start New Query</span>
          </button>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
            <span>Recent Discussions ({sessions.length})</span>
            {sessions.length > 0 && onClearAllSessions && (
              <button
                type="button"
                onClick={onClearAllSessions}
                className="text-[10px] text-slate-400 hover:text-rose-600 transition-colors"
                title="Clear all conversation history"
              >
                Clear All
              </button>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-xs">
              <MessageSquare className="w-6 h-6 mx-auto mb-1.5 opacity-40 text-slate-400" />
              <p>No previous conversations.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Your query history will appear here.</p>
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const title = session.title || session.messages?.[0]?.content || 'New Conversation';
              const messageCount = session.messages ? session.messages.length : 0;
              const formattedDate = session.updatedAt
                ? new Date(session.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })
                : '';

              return (
                <div
                  key={session.id}
                  className={`group relative flex items-center justify-between gap-2 p-2.5 rounded-xl cursor-pointer transition-all ${
                    isActive
                      ? 'bg-navy-50/90 text-navy-900 font-bold border border-navy-200/80 shadow-2xs'
                      : 'hover:bg-slate-100/80 text-slate-700'
                  }`}
                  onClick={() => {
                    onSelectSession(session.id);
                    if (onClose) onClose();
                  }}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <MessageSquare
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        isActive ? 'text-navy-900' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs truncate leading-snug">{title}</p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-normal mt-0.5">
                        <span>{formattedDate}</span>
                        <span>•</span>
                        <span>{messageCount} msg{messageCount !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  {onDeleteSession && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all"
                      title="Delete chat session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Knowledge Base Status Card */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <div className="p-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
              <Database className="w-4 h-4 text-saffron-600" />
              <span>RAG Knowledge Index</span>
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-slate-400" />
                  Indexed Standards
                </span>
                <span className="font-bold text-navy-900 font-mono">30+ IS Codes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Layers className="w-3 h-3 text-slate-400" />
                  Categories Covered
                </span>
                <span className="font-bold text-navy-900">6 Domains</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Grounding Mode
                </span>
                <span className="font-bold text-emerald-700">Strict 0% Hallucination</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
