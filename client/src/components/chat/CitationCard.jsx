import React from 'react';
import { FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import Badge from '../ui/Badge.jsx';

/**
 * Interactive Citation Card for Grounded Indian Standards
 */
export default function CitationCard({ citation, onInspect }) {
  if (!citation) return null;

  return (
    <div className="group relative flex flex-col justify-between p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-saffron-300 transition-all duration-200 text-left">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-5 h-5 rounded-md bg-navy-50 flex items-center justify-center flex-shrink-0 text-navy-800">
              <ShieldCheck className="w-3.5 h-3.5 text-navy-700" />
            </div>
            <span className="font-extrabold text-xs text-navy-900 tracking-tight truncate font-mono">
              {citation.is_number}
            </span>
          </div>
          {citation.year && (
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded flex-shrink-0">
              {citation.year}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-700 font-medium line-clamp-2 leading-snug mb-2 group-hover:text-navy-900">
          {citation.title}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 mt-1">
        <Badge variant={citation.category} size="sm">
          {citation.category}
        </Badge>
        {onInspect && (
          <button
            type="button"
            onClick={() => onInspect(citation.id || citation.is_number)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-saffron-600 hover:text-saffron-700 group-hover:translate-x-0.5 transition-all"
          >
            <span>View Specs</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
