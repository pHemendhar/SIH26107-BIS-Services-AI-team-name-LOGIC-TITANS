import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, X, Sparkles, Trash2, ArrowRight, Printer } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';


/**
 * Side-by-side Standards Comparison Dock & Modal
 */
export function StandardsCompareDock({
  comparedStandards = [],
  onRemove,
  onClearAll,
  onOpenModal,
}) {
  if (comparedStandards.length === 0) return null;

  return (
    <aside
      aria-label="Standards comparison tray"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl bg-navy-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-navy-700/80 p-3.5 px-4 flex items-center justify-between gap-4 animate-slideUp"
    >
      <div className="flex items-center gap-3 overflow-x-auto py-0.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-saffron-400 shrink-0">
          <Scale className="w-4 h-4" />
          <span>Compare ({comparedStandards.length}/3):</span>
        </div>

        <div className="flex items-center gap-2">
          {comparedStandards.map((std) => (
            <div
              key={std.id}
              className="flex items-center gap-1.5 bg-navy-800 border border-navy-700 rounded-lg px-2.5 py-1 text-xs shrink-0 font-mono shadow-xs"
            >
              <span>{std.is_number}</span>
              <button
                type="button"
                onClick={() => onRemove(std.id)}
                className="text-slate-400 hover:text-rose-400 transition-colors p-0.5"
                title="Remove from comparison"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors p-1.5"
          title="Clear all"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <Button
          variant="saffron"
          size="xs"
          onClick={onOpenModal}
          disabled={comparedStandards.length < 2}
          className="text-xs font-bold px-3 py-1.5"
        >
          Compare Now ({comparedStandards.length})
        </Button>
      </div>
    </aside>
  );
}

/**
 * Full Side-by-Side Comparison Modal Dialog
 */
export default function StandardsCompareModal({
  isOpen,
  onClose,
  standards = [],
  onRemove,
}) {
  const navigate = useNavigate();

  const handleAskComparisonAI = () => {
    const isCodes = standards.map((s) => s.is_number).join(' vs ');
    const prompt = encodeURIComponent(
      `Compare and contrast the scope, differences, and compliance requirements between Indian Standards ${isCodes}.`
    );
    onClose();
    navigate(`/chat?prompt=${prompt}`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-5xl"
      title="Side-by-Side Standards Comparison"
      subtitle={`Comparing ${standards.length} Indian Standards specifications`}
      footer={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            icon={Printer}
            onClick={() => window.print()}
            className="text-xs"
          >
            Print Comparison Report
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="saffron"
              size="sm"
              icon={Sparkles}
              onClick={handleAskComparisonAI}
            >
              Ask AI to Compare Standards
            </Button>
          </div>
        </div>
      }

    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="p-3 font-bold text-slate-500 uppercase w-32 shrink-0">
                Attribute
              </th>
              {standards.map((std) => (
                <th key={std.id} className="p-3 font-bold text-navy-900 border-l border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm">{std.is_number}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(std.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {/* Category */}
            <tr>
              <td className="p-3 font-bold text-slate-600 bg-slate-50/50">Category</td>
              {standards.map((std) => (
                <td key={std.id} className="p-3 border-l border-slate-100">
                  <Badge variant={std.category} size="xs">
                    {std.category}
                  </Badge>
                </td>
              ))}
            </tr>

            {/* Year of Issue */}
            <tr>
              <td className="p-3 font-bold text-slate-600 bg-slate-50/50">Publication Year</td>
              {standards.map((std) => (
                <td key={std.id} className="p-3 border-l border-slate-100 font-semibold text-slate-800">
                  {std.year_of_issue}
                </td>
              ))}
            </tr>

            {/* Title */}
            <tr>
              <td className="p-3 font-bold text-slate-600 bg-slate-50/50">Full Official Title</td>
              {standards.map((std) => (
                <td key={std.id} className="p-3 border-l border-slate-100 font-medium text-navy-900 leading-snug">
                  {std.title}
                </td>
              ))}
            </tr>

            {/* Overview */}
            <tr>
              <td className="p-3 font-bold text-slate-600 bg-slate-50/50">Standard Overview</td>
              {standards.map((std) => (
                <td key={std.id} className="p-3 border-l border-slate-100 text-slate-600 leading-relaxed">
                  {std.description}
                </td>
              ))}
            </tr>

            {/* Scope */}
            <tr>
              <td className="p-3 font-bold text-slate-600 bg-slate-50/50">Technical Scope</td>
              {standards.map((std) => (
                <td key={std.id} className="p-3 border-l border-slate-100 text-slate-600 leading-relaxed">
                  {std.scope}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
