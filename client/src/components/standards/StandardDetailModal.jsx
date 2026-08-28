import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Bot,
  Bookmark,
  Copy,
  Check,
  Calendar,
  Layers,
  ShieldCheck,
  FlaskConical,
  ExternalLink,
  Info,
  Sparkles,
  Share2,
  Printer,
} from 'lucide-react';

import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import { getStandardById } from '../../services/api.js';

/**
 * Rich Detail Modal for In-Depth Exploration of an IS Code
 */
export default function StandardDetailModal({
  standardId,
  initialStandard,
  isOpen,
  onClose,
  isBookmarked = false,
  onToggleBookmark,
}) {
  const [standard, setStandard] = useState(initialStandard || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [copied, setCopied] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (initialStandard) {
      setStandard(initialStandard);
    }
    if (isOpen && standardId) {
      fetchDetails(standardId);
    }
  }, [isOpen, standardId, initialStandard]);

  const fetchDetails = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getStandardById(id);
      if (res.data) {
        setStandard(res.data);
      }
    } catch (err) {
      console.error('Failed to load standard details:', err);
      setError('Unable to load standard details from database.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!standard) return;
    navigator.clipboard.writeText(standard.is_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCitation = () => {
    if (!standard) return;
    const citation = `Bureau of Indian Standards. (${standard.year_of_issue}). ${standard.is_number}: ${standard.title}. New Delhi, India.`;
    navigator.clipboard.writeText(citation);
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const handleAskAI = () => {
    if (!standard) return;
    const prompt = encodeURIComponent(
      `Can you explain the key compliance criteria, testing methods, and manufacturer requirements for ${standard.is_number} (${standard.title})?`
    );
    navigate(`/chat?prompt=${prompt}`);
  };

  if (!standard && !loading && !error) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={
        standard ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono bg-navy-900 text-white text-xs px-2.5 py-1 rounded-md">
              {standard.is_number}
            </span>
            <Badge variant={standard.category} size="sm">
              {standard.category}
            </Badge>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1 ml-auto">
              <Calendar className="w-3.5 h-3.5" />
              Year: {standard.year_of_issue}
            </span>
          </div>
        ) : (
          'Standard Specification'
        )
      }
      footer={
        standard && (
          <div className="w-full flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCitation}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-navy-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs font-medium cursor-pointer transition-colors"
              >
                {copiedCitation ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedCitation ? 'Citation Copied!' : 'Copy Citation'}</span>
              </button>

              <a
                href="https://www.services.bis.gov.in/php/BIS_2.0/bisconnect/knowyourstandards/indian_standards/isdetails"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-navy-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs font-medium transition-colors"
              >
                <span>BIS Portal</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
                className="text-xs border-slate-300"
              >
                Print Factsheet
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={onClose}
              >
                Close
              </Button>
              <Button
                variant="saffron"
                size="sm"
                icon={Sparkles}
                onClick={handleAskAI}
              >
                Ask BIS Sahayak AI
              </Button>
            </div>
          </div>
        )
      }

    >
      {loading ? (
        <div className="space-y-4 py-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-navy-800 border-t-transparent" />
          <p className="text-sm text-slate-500 font-medium">
            Fetching standard specifications and testing criteria...
          </p>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-lg text-sm">
          {error}
        </div>
      ) : standard ? (
        <div className="space-y-6">
          {/* Header Title Section */}
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <h2 className="text-lg md:text-xl font-bold text-navy-900 leading-snug">
              {standard.title}
            </h2>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                Sector: <strong className="text-slate-700">{standard.category}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Year of Issue: <strong className="text-slate-700">{standard.year_of_issue}</strong>
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Conformity Status: <strong className="text-emerald-700">BIS Quality Control Order (QCO) Active</strong>
              </span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`pb-2.5 px-3 text-xs md:text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-navy-800 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Overview & Highlights
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scope')}
              className={`pb-2.5 px-3 text-xs md:text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'scope'
                  ? 'border-navy-800 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Technical Scope
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('testing')}
              className={`pb-2.5 px-3 text-xs md:text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'testing'
                  ? 'border-navy-800 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Quality & Testing
            </button>
            {standard.related && standard.related.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('related')}
                className={`pb-2.5 px-3 text-xs md:text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'related'
                    ? 'border-navy-800 text-navy-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Related Standards ({standard.related.length})
              </button>
            )}
          </div>

          {/* Tab Content Panes */}
          <div className="space-y-4 text-sm leading-relaxed text-slate-700">
            {activeTab === 'overview' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                  <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-navy-800" />
                    Standard Summary
                  </h4>
                  <p className="text-slate-700 leading-relaxed text-xs md:text-sm">
                    {standard.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/80 rounded-xl">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                      <ShieldCheck className="w-4 h-4" />
                      Certification Scheme
                    </div>
                    <p className="text-xs text-emerald-900 mt-1">
                      Covered under <strong>ISI Product Certification Scheme (Scheme-I)</strong> & mandatory BIS Quality Control Orders.
                    </p>
                  </div>

                  <div className="p-3.5 bg-amber-50/60 border border-amber-200/80 rounded-xl">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      Target Stakeholders
                    </div>
                    <p className="text-xs text-amber-900 mt-1">
                      Manufacturers, Quality Testing Labs, Conformity Assessors, Importers, and Retailers.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'scope' && (
              <div className="space-y-3 animate-fadeIn">
                <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 shadow-2xs">
                  <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                    Technical Scope & Applicability
                  </h4>
                  <p className="text-slate-700 text-xs md:text-sm leading-relaxed">
                    {standard.scope}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                  <span className="font-bold text-navy-900">Key Dimensions & Parameters Covered:</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                    <li>Material composition & mechanical durability tolerances</li>
                    <li>Operational safety margins and environmental endurance</li>
                    <li>Marking, packaging, and label conformity specifications</li>
                    <li>Protection against electrical, mechanical, or chemical hazards</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'testing' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="p-4 bg-blue-50/50 border border-blue-200/80 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-blue-700" />
                    Prescribed Testing Requirements
                  </h4>
                  <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                    To obtain and maintain a BIS license for <strong>{standard.is_number}</strong>, manufacturers must conduct both in-house factory testing and independent third-party laboratory verification against:
                  </p>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 pt-1">
                    <li><strong>Routine Factory Tests:</strong> Conducted on every production batch.</li>
                    <li><strong>Type & Acceptance Tests:</strong> Verified during initial licensing and periodic surveillance audits.</li>
                    <li><strong>Sample Retention & Traceability:</strong> Mandatory retention of sample test records under the Scheme of Testing and Inspection (STI).</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'related' && standard.related && (
              <div className="space-y-3 animate-fadeIn">
                <p className="text-xs text-slate-500 font-medium">
                  Other Indian Standards published under the <strong>{standard.category}</strong> sector:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {standard.related.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => fetchDetails(rel.id)}
                      className="p-3 bg-white border border-slate-200 hover:border-navy-800 rounded-lg shadow-2xs hover:shadow cursor-pointer transition-all space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-navy-900">
                          {rel.is_number}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {rel.year_of_issue}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-700 line-clamp-2">
                        {rel.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
