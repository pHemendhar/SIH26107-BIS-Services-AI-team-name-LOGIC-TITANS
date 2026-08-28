import React, { useState, useEffect } from 'react';
import { Bot, User, Check, Copy, ThumbsUp, ThumbsDown, Sparkles, BookOpen, ShieldCheck, CornerDownRight, Volume2, VolumeX } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer.jsx';
import CitationCard from './CitationCard.jsx';
import { sendChatFeedback } from '../../services/api.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Message Bubble Component supporting Grounded Citations, Markdown, Text-to-Speech & Feedback
 */
export default function ChatMessage({
  message,
  onInspectStandard,
  onFollowUpClick,
}) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(null); // null | 'helpful' | 'unhelpful'
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { isHindi } = useLanguage();

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Text to Speech playback
  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported by your browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel(); // Cancel any prior speech
      // Strip markdown asterisks, hashes, backticks for clean speech
      const plainText = message.content
        .replace(/[*#`_~[\]()]/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .slice(0, 1500); // Read up to first 1500 chars

      const utterance = new SpeechSynthesisUtterance(plainText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.lang = isHindi ? 'hi-IN' : 'en-IN';

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  // Feedback rating handler
  const handleFeedback = async (rating) => {
    if (liked === rating) return;
    setLiked(rating);
    try {
      await sendChatFeedback({
        question: message.question || 'Chat Query',
        rating,
      });
      setFeedbackSent(true);
      setTimeout(() => setFeedbackSent(false), 2500);
    } catch (err) {
      console.warn('Could not submit feedback:', err);
    }
  };

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  if (isUser) {
    return (
      <div className="flex justify-end gap-3 max-w-4xl mx-auto w-full group animate-fadeIn">
        <div className="flex flex-col items-end max-w-[85%] sm:max-w-[75%]">
          <div className="flex items-center gap-1.5 mb-1 px-1">
            <span className="text-[11px] font-semibold text-slate-400">{formattedTime}</span>
            <span className="text-[11px] font-bold text-navy-800">You</span>
          </div>

          <div className="px-4 py-3 rounded-2xl rounded-tr-none bg-navy-900 text-white shadow-sm text-sm leading-relaxed whitespace-pre-wrap selection:bg-saffron-500 selection:text-white">
            {message.content}
          </div>

          {message.standardContext && (
            <div className="flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-saffron-50 border border-saffron-200 rounded-md text-[10px] font-bold text-saffron-800">
              <ShieldCheck className="w-3 h-3 text-saffron-600" />
              <span>Context: {message.standardContext}</span>
            </div>
          )}
        </div>

        <div className="w-8 h-8 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 flex-shrink-0 mt-4 shadow-sm border border-slate-300/60">
          <User className="w-4 h-4" />
        </div>
      </div>
    );
  }

  // Assistant Message
  return (
    <div className="flex justify-start gap-3 max-w-4xl mx-auto w-full group animate-fadeIn">
      {/* BIS Emblem Avatar */}
      <div className="w-8 h-8 rounded-xl gov-gradient-navy flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-md border border-navy-800">
        <Bot className="w-4 h-4 text-saffron-400" />
      </div>

      <div className="flex flex-col items-start max-w-[92%] sm:max-w-[85%] min-w-0">
        {/* Header with GovTech Pill */}
        <div className="flex items-center gap-2 mb-1.5 px-1">
          <span className="text-xs font-extrabold text-navy-900 tracking-tight">BIS Sahayak AI</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
            Verified IS Grounding
          </span>
          <span className="text-[11px] font-medium text-slate-400">{formattedTime}</span>
        </div>

        {/* Main Response Box */}
        <div className="w-full px-5 py-4 rounded-2xl rounded-tl-none bg-white border border-slate-200/90 shadow-sm text-sm text-slate-800 leading-relaxed">
          {message.isLoading ? (
            <div className="flex items-center gap-2 py-3 text-slate-500">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-saffron-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-navy-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs font-semibold text-slate-600 ml-1">
                {isHindi
                  ? '30+ भारतीय मानकों में खोज और तकनीकी विश्लेषण जारी है...'
                  : 'Searching 30+ Indian Standards & synthesizing compliance requirements...'}
              </span>
            </div>
          ) : (
            <>
              <MarkdownRenderer
                content={message.content}
                onStandardClick={(isCode) => onInspectStandard && onInspectStandard(isCode)}
              />

              {/* Citations Grid */}
              {message.citations && message.citations.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900 mb-2.5">
                    <BookOpen className="w-3.5 h-3.5 text-saffron-600" />
                    <span>Cited Official Indian Standards ({message.citations.length})</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {message.citations.map((citation, idx) => (
                      <CitationCard
                        key={idx}
                        citation={citation}
                        onInspect={(id) => onInspectStandard && onInspectStandard(id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Follow-up Prompts */}
              {message.suggestedFollowUps && message.suggestedFollowUps.length > 0 && (
                <div className="mt-5 pt-3.5 border-t border-dashed border-slate-200">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                    <CornerDownRight className="w-3 h-3 text-saffron-600" />
                    <span>{isHindi ? 'सुझाए गए अगले प्रश्न' : 'Suggested Next Questions'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {message.suggestedFollowUps.map((followUp, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onFollowUpClick && onFollowUpClick(followUp)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-saffron-50 hover:text-navy-900 hover:border-saffron-300 px-3 py-1.5 rounded-lg border border-slate-200 transition-all text-left"
                      >
                        <span>{followUp}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Message Actions Bar */}
        {!message.isLoading && (
          <div className="flex items-center gap-2 mt-2 px-1 text-slate-400">
            {/* Copy Button */}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-navy-900 px-2 py-1 rounded-md hover:bg-slate-100 transition-colors"
              title="Copy answer to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-bold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {/* Text to Speech Speaker Button */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md transition-colors ${
                isSpeaking
                  ? 'text-saffron-600 bg-saffron-50 font-bold animate-pulse'
                  : 'text-slate-500 hover:text-navy-900 hover:bg-slate-100'
              }`}
              title={isSpeaking ? 'Stop listening' : 'Listen to answer (Speech Audio)'}
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-saffron-600" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
            </button>

            <div className="h-3 w-px bg-slate-200" />

            {/* Thumbs Up Feedback */}
            <button
              type="button"
              onClick={() => handleFeedback('helpful')}
              className={`p-1 rounded-md transition-colors ${
                liked === 'helpful' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
              }`}
              title="Helpful response"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>

            {/* Thumbs Down Feedback */}
            <button
              type="button"
              onClick={() => handleFeedback('unhelpful')}
              className={`p-1 rounded-md transition-colors ${
                liked === 'unhelpful' ? 'text-rose-600 bg-rose-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
              }`}
              title="Report unhelpful response"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>

            {feedbackSent && (
              <span className="text-[10px] text-emerald-600 font-bold animate-fadeIn">
                ✓ Feedback recorded
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
