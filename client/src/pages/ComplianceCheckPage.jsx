import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  HelpCircle, 
  Printer, 
  Sparkles, 
  FileText, 
  Layers, 
  ArrowRight, 
  RefreshCw, 
  Search, 
  Check, 
  Building2, 
  Award,
  AlertOctagon,
  ChevronRight,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { getStandards, getComplianceChecklist, submitComplianceAssessment } from '../services/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';

export default function ComplianceCheckPage() {
  const navigate = useNavigate();
  const { isHindi } = useLanguage();

  // Standards list state
  const [standards, setStandards] = useState([]);
  const [selectedStandard, setSelectedStandard] = useState(null);
  const [checklistData, setChecklistData] = useState(null);
  const [isLoadingChecklist, setIsLoadingChecklist] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Assessment answers state: { [clauseId]: 'compliant' | 'partial' | 'non_compliant' }
  const [answers, setAnswers] = useState({});
  const [report, setReport] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Fetch standards list on mount
  useEffect(() => {
    async function loadStandards() {
      try {
        const res = await getStandards({ limit: 50 });
        if (res && res.data && res.data.standards) {
          setStandards(res.data.standards);
          // Default to first standard
          if (res.data.standards.length > 0) {
            handleSelectStandard(res.data.standards[0]);
          }
        }
      } catch (err) {
        console.warn('Could not load standards:', err);
      }
    }
    loadStandards();
  }, []);

  // Handle Select Standard
  const handleSelectStandard = async (standard) => {
    setSelectedStandard(standard);
    setReport(null);
    setAnswers({});
    try {
      setIsLoadingChecklist(true);
      const res = await getComplianceChecklist(standard.is_number);
      if (res && res.data) {
        setChecklistData(res.data);
        // Initialize all answers to 'compliant' or 'non_compliant'
        const initial = {};
        (res.data.checklist || []).forEach((c) => {
          initial[c.id] = 'compliant';
        });
        setAnswers(initial);
      }
    } catch (err) {
      console.warn('Could not load checklist:', err);
    } finally {
      setIsLoadingChecklist(false);
    }
  };

  // Answer change handler
  const handleAnswerChange = (clauseId, status) => {
    setAnswers((prev) => ({
      ...prev,
      [clauseId]: status,
    }));
    // Reset report if answers modified to prompt re-evaluating
    setReport(null);
  };

  // Run Compliance Evaluation
  const handleRunEvaluation = async () => {
    if (!selectedStandard) return;
    try {
      setIsEvaluating(true);
      const res = await submitComplianceAssessment({
        standard_is_number: selectedStandard.is_number,
        answers,
      });
      if (res && res.data) {
        setReport(res.data);
        // Scroll smoothly to report section
        setTimeout(() => {
          const reportElement = document.getElementById('compliance-report-view');
          if (reportElement) {
            reportElement.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    } catch (err) {
      alert('Failed to evaluate assessment: ' + err.message);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Filtered standards for selector
  const filteredStandards = useMemo(() => {
    if (!searchQuery.trim()) return standards;
    const q = searchQuery.toLowerCase();
    return standards.filter(
      (s) =>
        s.is_number.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [standards, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white pt-12 pb-14 px-4 border-b border-navy-800 shadow-md">
        <div className="max-w-6xl mx-auto relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-800/80 border border-saffron-500/30 text-saffron-300 text-xs font-semibold backdrop-blur-sm shadow-inner">
            <Award className="w-4 h-4 text-saffron-400" />
            <span>{isHindi ? 'स्मार्ट अनुपालन एवं गैप विश्लेषण इंजन' : 'BIS Smart Compliance & Gap Analysis Engine'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {isHindi ? 'मानक अनुपालन स्व-मूल्यांकन पोर्टल' : 'Compliance Self-Assessment & Gap Analysis'}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            {isHindi
              ? 'भारतीय मानकों के आधार पर अपने विनिर्माण संयंत्र का धारा-दर-धारा (Clause-by-Clause) तकनीकी मूल्यांकन करें। बीआईएस प्रमाणन के लिए अपनी तैयारी स्कोर (%) मापें और कमियों को सुधारने के लिए कार्ययोजना प्राप्त करें।'
              : 'Perform interactive clause-by-clause self-assessments against mandatory Indian Standards. Calculate your facility readiness score (0-100%) for BIS certification, pinpoint critical non-conformity risks, and receive actionable remediation plans.'}
          </p>
        </div>
      </section>

      {/* Main Workspace */}
      <div className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
        {/* Step 1: Select Target Standard */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-navy-950 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">1</span>
                <span>Select Target Indian Standard (IS Code)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose the standard specifications you wish to audit against
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter standard codes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-navy-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Standards Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 text-xs">
            {filteredStandards.slice(0, 10).map((std) => {
              const isSelected = selectedStandard?.id === std.id;
              return (
                <button
                  key={std.id}
                  type="button"
                  onClick={() => handleSelectStandard(std)}
                  className={`px-3 py-2 rounded-xl border transition-all shrink-0 text-left font-mono font-bold flex items-center gap-2 ${
                    isSelected
                      ? 'bg-navy-900 border-navy-900 text-white shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  <span>{std.is_number}</span>
                  <span className={`text-[10px] font-sans font-normal px-1.5 py-0.2 rounded ${
                    isSelected ? 'bg-navy-800 text-slate-200' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {std.category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Standard Summary Card */}
          {selectedStandard && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-navy-900 bg-saffron-100 text-saffron-900 px-2.5 py-0.5 rounded border border-saffron-200">
                    {selectedStandard.is_number}
                  </span>
                  <span className="text-xs font-bold text-slate-700">{selectedStandard.category}</span>
                </div>
                <h3 className="text-sm font-bold text-navy-950">
                  {selectedStandard.title}
                </h3>
              </div>

              <div className="text-xs text-slate-500 font-medium shrink-0">
                <span>Total Audit Clauses: </span>
                <strong className="text-navy-900 font-bold font-mono">
                  {checklistData?.checklist?.length || 5} Clauses
                </strong>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Interactive Clause-by-Clause Evaluation */}
        {isLoadingChecklist ? (
          <div className="text-center py-12 text-xs text-slate-500">Loading technical clauses...</div>
        ) : checklistData && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-navy-950 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">2</span>
                  <span>Clause-by-Clause Conformity Evaluation</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select current compliance status for each mandatory clause
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Compliant
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Partial
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Non-Compliant
                </span>
              </div>
            </div>

            {/* Clauses List */}
            <div className="space-y-4">
              {checklistData.checklist.map((clause, index) => {
                const currentAnswer = answers[clause.id] || 'compliant';
                return (
                  <div
                    key={clause.id}
                    className={`rounded-2xl p-5 border transition-all space-y-3 ${
                      currentAnswer === 'compliant'
                        ? 'border-emerald-200 bg-emerald-50/15'
                        : currentAnswer === 'partial'
                        ? 'border-amber-200 bg-amber-50/15'
                        : 'border-rose-200 bg-rose-50/15'
                    }`}
                  >
                    {/* Clause Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-extrabold text-navy-900 bg-navy-100 px-2 py-0.5 rounded border border-navy-200">
                          {clause.clause_number}
                        </span>
                        <h4 className="text-sm font-extrabold text-navy-950">
                          {clause.clause_title}
                        </h4>
                        {clause.critical && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                            Critical Parameter
                          </span>
                        )}
                      </div>

                      {/* 3 Status Radio Buttons */}
                      <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => handleAnswerChange(clause.id, 'compliant')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                            currentAnswer === 'compliant'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Compliant</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAnswerChange(clause.id, 'partial')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                            currentAnswer === 'partial'
                              ? 'bg-amber-500 text-navy-950 shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span>Partial</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAnswerChange(clause.id, 'non_compliant')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                            currentAnswer === 'non_compliant'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Non-Compliant</span>
                        </button>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {clause.description}
                    </p>

                    {/* Technical Guidance Tip */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2 text-xs text-slate-600">
                      <HelpCircle className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900 font-semibold">Testing Guidance: </strong>
                        <span>{clause.guidance}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Evaluate Action Button */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button
                variant="saffron"
                onClick={handleRunEvaluation}
                disabled={isEvaluating}
                className="px-8 py-3 font-bold text-sm shadow-md flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                <span>{isEvaluating ? 'Evaluating Assessment...' : 'Generate Gap Analysis & Readiness Score'}</span>
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Generated Gap Analysis & Readiness Report */}
        {report && (
          <div id="compliance-report-view" className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-navy-900 shadow-xl space-y-6 animate-fadeIn font-sans">
            {/* Report Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-slate-200 pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  BIS Sahayak Technical Audit
                </span>
                <h3 className="text-2xl font-extrabold text-navy-950">
                  Compliance Readiness & Gap Report
                </h3>
                <p className="text-xs text-slate-600 font-mono mt-0.5">
                  Standard: {report.standard_is_number} — {report.standard_title}
                </p>
              </div>

              {/* Gauge Score Box */}
              <div className={`p-4 rounded-2xl border text-center min-w-[160px] shadow-sm ${
                report.readiness_score >= 80 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
                  : report.readiness_score >= 50
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}>
                <p className="text-xs uppercase font-extrabold tracking-wider">Readiness Score</p>
                <p className="text-4xl font-extrabold font-mono mt-0.5">{report.readiness_score}%</p>
                <span className="text-[11px] font-bold mt-1 inline-block">
                  {report.readiness_badge}
                </span>
              </div>
            </div>

            {/* Summary Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-3.5 rounded-xl bg-slate-50 border text-center">
                <p className="text-[11px] font-semibold text-slate-500">Total Clauses</p>
                <p className="text-xl font-extrabold text-navy-950 mt-0.5">{report.summary.total_clauses}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <p className="text-[11px] font-semibold text-emerald-800">Fully Compliant</p>
                <p className="text-xl font-extrabold text-emerald-700 mt-0.5">{report.summary.compliant}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
                <p className="text-[11px] font-semibold text-amber-800">Partially Compliant</p>
                <p className="text-xl font-extrabold text-amber-700 mt-0.5">{report.summary.partial}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-center">
                <p className="text-[11px] font-semibold text-rose-800">Critical Gaps</p>
                <p className="text-xl font-extrabold text-rose-700 mt-0.5">{report.summary.critical_gaps_count}</p>
              </div>
            </div>

            {/* Eligibility Assessment Banner */}
            <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
              report.eligible_to_apply
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}>
              {report.eligible_to_apply ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs space-y-0.5">
                <p className="font-extrabold text-sm">
                  {report.eligible_to_apply
                    ? 'Facility Qualified for BIS Factory Audit'
                    : 'Remediation Required Before Formal Application'}
                </p>
                <p className="text-slate-700">
                  {report.eligible_to_apply
                    ? 'Your responses demonstrate comprehensive adherence to all core safety parameters and testing infrastructure. You may proceed to submit your formal application.'
                    : 'To avoid rejection during the mandatory preliminary document scrutiny, resolve all critical non-conformities listed below.'}
                </p>
              </div>
            </div>

            {/* Actionable Corrective Recommendations */}
            {report.recommendations.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold text-navy-950 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-saffron-600" />
                  <span>Corrective Action & Remediation Plan ({report.recommendations.length} items)</span>
                </h4>

                <div className="space-y-2.5">
                  {report.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900">{rec.clause}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          rec.severity === 'Critical'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {rec.severity}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Action Required: </strong>
                        {rec.remedy}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Report Actions */}
            <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="text-xs flex items-center gap-1.5 w-full sm:w-auto"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Readiness Report</span>
              </Button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/chat?prompt=${encodeURIComponent(`Review our gap analysis report for ${report.standard_is_number}. What specific lab equipment and quality control steps do we need to close the gaps?`)}`)}
                  className="text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
                  <span>Consult AI on Gaps</span>
                </Button>

                <Button
                  variant="saffron"
                  onClick={() => navigate('/dashboard?tab=applications&action=new')}
                  className="text-xs font-bold flex items-center gap-1.5"
                >
                  <span>Apply for BIS License</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
