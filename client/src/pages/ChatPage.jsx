import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  Layers,
  BookOpen,
  ShieldCheck,
  Zap,
  Droplets,
  Building2,
  Baby,
  RefreshCw,
  Info,
} from 'lucide-react';
import ChatHeader from '../components/chat/ChatHeader.jsx';
import ChatSidebar from '../components/chat/ChatSidebar.jsx';
import ChatMessage from '../components/chat/ChatMessage.jsx';
import ChatInput from '../components/chat/ChatInput.jsx';
import SuggestedPrompts from '../components/chat/SuggestedPrompts.jsx';
import StandardDetailModal from '../components/standards/StandardDetailModal.jsx';
import {
  sendChatMessage,
  getLocalChatSessions,
  saveLocalChatSession,
  deleteLocalChatSession,
  clearAllLocalChatSessions,
} from '../services/api.js';

export default function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [standardContext, setStandardContext] = useState(null);
  const [inspectingStandardId, setInspectingStandardId] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const messagesEndRef = useRef(null);
  const initializedRef = useRef(false);

  // Auto-scroll to bottom of conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initialize Sessions and check URL parameters on mount
  useEffect(() => {
    const loadedSessions = getLocalChatSessions();
    setSessions(loadedSessions);

    const initialPrompt = searchParams.get('prompt') || searchParams.get('q');
    const initialStdId = searchParams.get('standardId');
    const initialStdCode = searchParams.get('standard');

    if (initialStdId || initialStdCode) {
      setStandardContext({
        id: initialStdId ? Number(initialStdId) : null,
        is_number: initialStdCode || `Standard #${initialStdId}`,
      });
    }

    if (initialPrompt && !initializedRef.current) {
      initializedRef.current = true;
      // Start a new session with this prompt
      const newSessionId = `session_${Date.now()}`;
      setActiveSessionId(newSessionId);
      setMessages([]);
      handleSendMessage(initialPrompt, initialStdId || null, newSessionId);
    } else if (loadedSessions.length > 0) {
      // Load most recent session
      const first = loadedSessions[0];
      setActiveSessionId(first.id);
      setMessages(first.messages || []);
      setShowSuggestions(first.messages && first.messages.length === 0);
    } else {
      // Create empty default session
      const newSessionId = `session_${Date.now()}`;
      setActiveSessionId(newSessionId);
      setMessages([]);
      setShowSuggestions(true);
    }
  }, []);

  // Handle switching sessions
  const handleSelectSession = (sessionId) => {
    const session = sessions.find((s) => s.id === sessionId);
    if (session) {
      setActiveSessionId(session.id);
      setMessages(session.messages || []);
      setShowSuggestions(!session.messages || session.messages.length === 0);
    }
  };

  // Start a fresh new chat session
  const handleNewChat = () => {
    const newSessionId = `session_${Date.now()}`;
    setActiveSessionId(newSessionId);
    setMessages([]);
    setStandardContext(null);
    setInput('');
    setShowSuggestions(true);
    // Clear search params
    setSearchParams({});
  };

  // Delete a specific session
  const handleDeleteSession = (sessionId) => {
    const updated = deleteLocalChatSession(sessionId);
    setSessions(updated);

    if (sessionId === activeSessionId) {
      if (updated.length > 0) {
        handleSelectSession(updated[0].id);
      } else {
        handleNewChat();
      }
    }
  };

  // Clear all sessions
  const handleClearAllSessions = () => {
    if (window.confirm('Are you sure you want to clear all conversation history?')) {
      clearAllLocalChatSessions();
      setSessions([]);
      handleNewChat();
    }
  };

  // Clear active conversation
  const handleClearActiveChat = () => {
    if (window.confirm('Clear current messages?')) {
      setMessages([]);
      setShowSuggestions(true);
      if (activeSessionId) {
        saveLocalChatSession({
          id: activeSessionId,
          title: 'Empty Conversation',
          messages: [],
        });
        setSessions(getLocalChatSessions());
      }
    }
  };

  // Export current conversation transcript to Markdown file
  const handleExportChat = () => {
    if (messages.length === 0) return;

    let markdown = `# BIS Sahayak AI — Indian Standards Conversation Transcript\n`;
    markdown += `**Exported At:** ${new Date().toLocaleString()}\n`;
    markdown += `**Domain:** Bureau of Indian Standards (BIS) Grounded RAG Assistant\n\n---\n\n`;

    messages.forEach((msg, idx) => {
      const time = new Date(msg.timestamp).toLocaleTimeString();
      if (msg.role === 'user') {
        markdown += `### 👤 User (${time})\n${msg.content}\n\n`;
      } else {
        markdown += `### 🤖 BIS Sahayak AI (${time})\n${msg.content}\n\n`;
        if (msg.citations && msg.citations.length > 0) {
          markdown += `**Cited Indian Standards:**\n`;
          msg.citations.forEach((c) => {
            markdown += `- **${c.is_number}** — ${c.title} (${c.category}, ${c.year || 'N/A'})\n`;
          });
          markdown += `\n`;
        }
      }
      markdown += `---\n\n`;
    });

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BIS_Sahayak_Chat_Export_${Date.now()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Send message handler
  const handleSendMessage = async (textToSend, overrideStandardId = null, targetSessionId = null) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || isLoading) return;

    const stdId = overrideStandardId || (standardContext ? standardContext.id : null);
    const currentSessId = targetSessionId || activeSessionId || `session_${Date.now()}`;

    // 1. Append User Message
    const userMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: queryText,
      timestamp: new Date().toISOString(),
      standardContext: standardContext ? standardContext.is_number : null,
    };

    // 2. Append Temporary Loading Assistant Bubble
    const loadingAssistantMessage = {
      id: `assistant_loading_${Date.now()}`,
      role: 'assistant',
      content: '',
      isLoading: true,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage, loadingAssistantMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setShowSuggestions(false);

    try {
      // 3. Call backend RAG service
      const res = await sendChatMessage(queryText, stdId);
      const data = res.data;

      const completedAssistantMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        citations: data.citations || [],
        suggestedFollowUps: data.suggestedFollowUps || [],
        matchedStandards: data.matchedStandards || [],
        isLoading: false,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...messages, userMessage, completedAssistantMessage];
      setMessages(finalMessages);

      // 4. Save Session to localStorage
      const sessionTitle = messages.length === 0 ? queryText.slice(0, 48) : undefined;
      const updatedSessions = saveLocalChatSession({
        id: currentSessId,
        title: sessionTitle || (sessions.find((s) => s.id === currentSessId)?.title) || queryText.slice(0, 48),
        messages: finalMessages,
      });

      setSessions(updatedSessions);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage = {
        id: `assistant_err_${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Unable to process query:** ${err.message || 'Server connection error.'}\n\nPlease verify that the backend server is running and try asking your question again.`,
        citations: [],
        isLoading: false,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...messages, userMessage, errorMessage];
      setMessages(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden font-sans">
      {/* Session Sidebar */}
      <ChatSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onClearAllSessions={handleClearAllSessions}
      />

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 relative">
        {/* Header */}
        <ChatHeader
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onClearChat={handleClearActiveChat}
          onExportChat={handleExportChat}
          standardContext={standardContext}
          messageCount={messages.length}
        />

        {/* Messages & Scroll Area */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-5 scrollbar-thin">
          {/* Welcoming State when Conversation is Empty */}
          {messages.length === 0 && (
            <div className="max-w-3xl mx-auto space-y-6 py-4 animate-fadeIn">
              {/* Hero Banner */}
              <div className="p-6 sm:p-8 rounded-3xl gov-gradient-navy text-white shadow-xl relative overflow-hidden text-center">
                <div className="absolute top-0 right-0 w-64 h-64 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-inner text-saffron-400">
                  <Bot className="w-7 h-7" />
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-400/30 text-saffron-300 text-xs font-bold mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Bureau of Indian Standards AI Knowledge Base</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2">
                  How can I assist your compliance today?
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
                  Ask natural language questions about Indian Standards (IS Codes), laboratory testing limits, Scheme of Testing and Inspection (STI), or ISI / CRS certification procedures.
                </p>

                {/* Grounding Guarantees Pill Bar */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-5 mt-5 border-t border-white/10 text-[11px] font-medium text-slate-300">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Strict Grounding
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-saffron-400" />
                    30+ IS Codes Indexed
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    Verified Citations
                  </span>
                </div>
              </div>

              {/* Categorized Suggested Prompts */}
              <SuggestedPrompts
                onSelectPrompt={(promptText) => {
                  setInput(promptText);
                  handleSendMessage(promptText);
                }}
              />
            </div>
          )}

          {/* Active Conversation Messages */}
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              onInspectStandard={(stdIdOrCode) => setInspectingStandardId(stdIdOrCode)}
              onFollowUpClick={(followUpText) => {
                setInput(followUpText);
                handleSendMessage(followUpText);
              }}
            />
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Capsule */}
        <div className="bg-slate-50/90 backdrop-blur-md pt-2 border-t border-slate-200/60">
          <ChatInput
            input={input}
            setInput={setInput}
            onSend={() => handleSendMessage(input)}
            isLoading={isLoading}
            standardContext={standardContext}
            onClearContext={() => setStandardContext(null)}
            onShowSuggestions={() => setShowSuggestions(!showSuggestions)}
          />
        </div>
      </div>

      {/* Standard Detail Modal for Direct Inspection */}
      {inspectingStandardId && (
        <StandardDetailModal
          standardId={inspectingStandardId}
          isOpen={Boolean(inspectingStandardId)}
          onClose={() => setInspectingStandardId(null)}
        />
      )}
    </div>
  );
}
