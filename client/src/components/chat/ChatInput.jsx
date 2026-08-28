import React, { useRef, useEffect, useState } from 'react';
import { Send, Sparkles, X, CornerDownLeft, ShieldCheck, Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Intelligent Chat Input Box with Voice Recognition, Auto-Resizing & Context Pill
 */
export default function ChatInput({
  input,
  setInput,
  onSend,
  isLoading,
  standardContext,
  onClearContext,
  onShowSuggestions,
}) {
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const { language, isHindi, t } = useLanguage();

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = isHindi ? 'hi-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [isHindi]);

  const toggleVoiceRecognition = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = isHindi ? 'hi-IN' : 'en-IN';
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Could not start recognition:', err);
      }
    }
  };

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        if (isListening && recognitionRef.current) {
          recognitionRef.current.stop();
        }
        onSend();
      }
    }
  };

  const handleClear = () => {
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const charCount = input.length;
  const maxChars = 1000;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4">
      {/* Standard Context Chip if active */}
      {standardContext && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 mb-2 bg-saffron-50/90 border border-saffron-200/90 rounded-xl text-xs text-saffron-900 animate-fadeIn">
          <div className="flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-4 h-4 text-saffron-600 flex-shrink-0" />
            <span className="font-semibold text-slate-700">{isHindi ? 'प्रासंगिक संदर्भ:' : 'Contextual Focus:'}</span>
            <span className="font-extrabold text-navy-900 font-mono">{standardContext.is_number || standardContext}</span>
          </div>
          {onClearContext && (
            <button
              type="button"
              onClick={onClearContext}
              className="p-1 text-saffron-700 hover:text-navy-900 hover:bg-saffron-100 rounded-md transition-colors"
              title="Remove standard context"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Live Voice Recording Pill */}
      {isListening && (
        <div className="flex items-center justify-between px-3.5 py-2 mb-2 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 animate-pulse shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
            <span className="font-bold">
              {isHindi ? 'आपकी आवाज़ सुनी जा रही है (हिंदी)...' : 'Listening to voice query (English)...'}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleVoiceRecognition}
            className="text-[11px] font-bold text-rose-700 hover:text-rose-900 underline"
          >
            {isHindi ? 'रोकें' : 'Stop'}
          </button>
        </div>
      )}

      {/* Input Capsule */}
      <div className="relative flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-md focus-within:border-navy-600 focus-within:ring-2 focus-within:ring-navy-600/10 transition-all duration-200">
        <div className="flex items-end gap-2 p-2.5 sm:p-3">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, maxChars))}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={
              standardContext
                ? isHindi
                  ? `${standardContext.is_number || standardContext} के परीक्षण मानदंडों, सुरक्षा सीमाओं आदि के बारे में पूछें...`
                  : `Ask anything about ${standardContext.is_number || standardContext} (e.g. testing limits, certification steps)...`
                : isHindi
                ? 'किसी भी भारतीय मानक (IS कोड), ISI मार्क, या गुणवत्ता परीक्षण के बारे में पूछें...'
                : 'Ask BIS Sahayak about any Indian Standard, ISI mark, test criteria, or IS code...'
            }
            className="flex-1 max-h-44 min-h-[44px] py-2 px-2 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none disabled:opacity-50"
          />

          {/* Quick Clear Button */}
          {input.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors mb-0.5"
              title="Clear input"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Voice Microphone Input Button */}
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoiceRecognition}
              className={`p-2.5 rounded-xl transition-all mb-0.5 flex items-center justify-center ${
                isListening
                  ? 'bg-rose-500 text-white shadow-md animate-pulse'
                  : 'text-slate-500 hover:text-navy-900 hover:bg-slate-100'
              }`}
              title={isListening ? 'Stop voice recording' : 'Click to speak question'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}

          {/* Send Button */}
          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || isLoading}
            className="flex items-center justify-center w-10 h-10 rounded-xl gov-gradient-saffron text-white shadow-sm hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0 mb-0.5"
            title="Send query (Enter)"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Input Footer Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/70 border-t border-slate-100 rounded-b-2xl text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1 font-medium">
              <CornerDownLeft className="w-3 h-3 text-slate-400" />
              {isHindi ? 'भेजने के लिए Enter दबाएं' : 'Press Enter to send, Shift+Enter for newline'}
            </span>

            {onShowSuggestions && (
              <button
                type="button"
                onClick={onShowSuggestions}
                className="inline-flex items-center gap-1 font-semibold text-saffron-600 hover:text-saffron-700"
              >
                <Sparkles className="w-3 h-3" />
                <span>{isHindi ? 'सुझाए गए विषय' : 'Explore Topics'}</span>
              </button>
            )}
          </div>

          <div className="font-mono text-[10px] text-slate-400">
            {charCount}/{maxChars}
          </div>
        </div>
      </div>
    </div>
  );
}
