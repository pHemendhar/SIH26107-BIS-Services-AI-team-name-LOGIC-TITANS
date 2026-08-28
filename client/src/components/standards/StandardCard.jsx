import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Bot,
  Bookmark,
  Copy,
  Check,
  Eye,
  Calendar,
  Layers,
  ArrowRight,
  Scale,
} from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';

/**
 * Interactive Standard Card with GovTech Styling & Actions
 */
export default function StandardCard({
  standard,
  onSelect,
  isBookmarked = false,
  onToggleBookmark,
  isCompared = false,
  onToggleCompare,
}) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const handleCopyCode = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(standard.is_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskAI = (e) => {
    e.stopPropagation();
    const prompt = encodeURIComponent(
      `Explain the technical requirements, scope, and testing parameters of ${standard.is_number} (${standard.title}) in simple terms.`
    );
    navigate(`/chat?prompt=${prompt}`);
  };

  return (
    <div
      onClick={() => onSelect(standard)}
      className={`group relative bg-white rounded-xl border transition-all duration-200 p-5 flex flex-col justify-between cursor-pointer hover:border-navy-800/40 hover:shadow-lg ${
        isCompared
          ? 'border-saffron-400 bg-saffron-50/20 ring-2 ring-saffron-400/30'
          : 'border-slate-200/90 shadow-sm'
      }`}
    >
      {/* Card Content Area */}
      <div className="space-y-3">
        {/* Top Badges & Quick Action Controls */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono font-bold text-xs bg-navy-900 text-white px-2.5 py-1 rounded-md shadow-2xs">
              {standard.is_number}
            </span>
            <Badge variant={standard.category} size="sm">
              {standard.category}
            </Badge>
          </div>

          <div className="flex items-center gap-1">
            {/* Copy Button */}
            <button
              type="button"
              onClick={handleCopyCode}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Copy IS Number"
              aria-label="Copy Standard Code"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Bookmark Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(standard.id);
              }}
              className={`p-1.5 rounded-md transition-colors ${
                isBookmarked
                  ? 'text-saffron-500 bg-saffron-50 hover:bg-saffron-100'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
              title={isBookmarked ? 'Saved to bookmarks' : 'Bookmark standard'}
              aria-label="Bookmark standard"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Standard Title */}
        <h3 className="text-sm md:text-base font-bold text-navy-900 leading-snug group-hover:text-navy-800 line-clamp-2">
          {standard.title}
        </h3>

        {/* Technical Description Excerpt */}
        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
          {standard.description}
        </p>

        {/* Metadata Strip */}
        <div className="flex items-center gap-3 pt-2 text-[11px] text-slate-500 border-t border-slate-100">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-400" />
            Issued: <strong className="text-slate-700">{standard.year_of_issue}</strong>
          </span>
          {standard.search_count !== undefined && (
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3 text-slate-400" />
              Views: <strong className="text-slate-700">{standard.search_count}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-4 mt-3 border-t border-slate-100/80 flex items-center justify-between gap-2">
        {/* Compare Checkbox */}
        <label
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-navy-900 cursor-pointer font-medium select-none"
        >
          <input
            type="checkbox"
            checked={isCompared}
            onChange={() => onToggleCompare(standard)}
            className="w-3.5 h-3.5 text-navy-800 rounded border-slate-300 focus:ring-navy-800 focus:ring-1"
          />
          <span>Compare</span>
        </label>

        {/* Right CTA Buttons */}
        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant="ghost"
            onClick={handleAskAI}
            icon={Bot}
            className="text-xs text-saffron-600 hover:text-saffron-700 hover:bg-saffron-50 font-semibold"
          >
            Ask AI
          </Button>

          <Button
            size="xs"
            variant="secondary"
            onClick={() => onSelect(standard)}
            icon={ArrowRight}
            iconPosition="right"
            className="text-xs font-semibold hover:bg-navy-800 hover:text-white"
          >
            Details
          </Button>
        </div>
      </div>
    </div>
  );
}
