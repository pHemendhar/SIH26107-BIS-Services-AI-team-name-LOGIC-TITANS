import React, { useRef } from 'react';
import { Search, X, Sparkles } from 'lucide-react';

const POPULAR_QUICK_TAGS = [
  'IS 1293',
  'IS 10500',
  'Drinking Water',
  'Toy Safety',
  'IS 456 Concrete',
  'LED Lighting',
  'PVC Cables',
  'Gold Hallmarking',
];

/**
 * Standards Search Input with Quick Recommendation Pills
 */
export default function StandardsSearchInput({
  value,
  onChange,
  onClear,
  onTagClick,
  placeholder = 'Search by IS number (e.g. IS 1293), product name, keyword, or test criteria...',
}) {
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClear();
      inputRef.current?.blur();
    }
  };

  return (
    <div className="space-y-3">
      {/* Main Search Bar */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-navy-800 transition-colors">
          <Search className="w-5 h-5" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-11 pr-10 py-3 text-sm md:text-base bg-white border border-slate-300/90 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-navy-800/30 focus:border-navy-800 transition-all"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Clear search input"
          >
            <div className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
              <X className="w-3.5 h-3.5" />
            </div>
          </button>
        )}
      </div>

      {/* Quick Search Recommendations */}
      <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
          Popular:
        </span>
        {POPULAR_QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onTagClick(tag)}
            className="px-2.5 py-1 rounded-full bg-slate-100/90 hover:bg-navy-50 hover:text-navy-800 text-slate-600 border border-slate-200/70 transition-all font-medium cursor-pointer"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
