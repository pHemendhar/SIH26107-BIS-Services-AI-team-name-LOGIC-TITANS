import { get } from '../config/db.js';
import { standardComplianceChecklists, getGenericChecklist } from '../data/complianceData.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Get Clause-by-Clause Compliance Checklist for a specific standard
 */
export async function getStandardChecklist(req, res, next) {
  try {
    const { standardId } = req.params;

    // Check if standardId is numeric ID or is_number string
    let standard = null;
    if (/^\d+$/.test(standardId)) {
      standard = await get('SELECT * FROM standards WHERE id = ?', [Number(standardId)]);
    } else {
      standard = await get('SELECT * FROM standards WHERE LOWER(is_number) = ?', [standardId.toLowerCase().trim()]);
    }

    if (!standard) {
      return next(new AppError('Standard not found in registry', 404));
    }

    // Look up specific or generic checklist
    let checklistObj = standardComplianceChecklists[standard.is_number];
    if (!checklistObj) {
      checklistObj = getGenericChecklist(standard);
    }

    return successResponse(res, {
      standard,
      ...checklistObj,
    }, 'Compliance checklist retrieved');
  } catch (err) {
    next(err);
  }
}

/**
 * Evaluate Compliance Self-Assessment & Generate Gap Analysis Report
 */
export async function evaluateComplianceAssessment(req, res, next) {
  try {
    const { standard_is_number, answers } = req.body;

    if (!standard_is_number || !answers || typeof answers !== 'object') {
      return next(new AppError('Please provide standard_is_number and answers object', 400));
    }

    const standard = await get('SELECT * FROM standards WHERE LOWER(is_number) = ?', [standard_is_number.toLowerCase().trim()]);
    
    let checklistObj = standardComplianceChecklists[standard_is_number];
    if (!checklistObj) {
      checklistObj = standard ? getGenericChecklist(standard) : null;
    }

    if (!checklistObj) {
      return next(new AppError('Checklist criteria not available for specified standard', 404));
    }

    const clauses = checklistObj.checklist;
    let totalScore = 0;
    let maxScore = 0;
    let compliantCount = 0;
    let partialCount = 0;
    let nonCompliantCount = 0;
    const criticalGaps = [];
    const recommendations = [];

    clauses.forEach((clause) => {
      const weight = clause.weight || 20;
      maxScore += weight;
      const status = answers[clause.id] || 'non_compliant';

      if (status === 'compliant') {
        totalScore += weight;
        compliantCount += 1;
      } else if (status === 'partial') {
        totalScore += weight * 0.5;
        partialCount += 1;
        recommendations.push({
          clause: `${clause.clause_number}: ${clause.clause_title}`,
          status: 'Partially Compliant',
          severity: 'Moderate',
          remedy: clause.guidance,
        });
      } else {
        nonCompliantCount += 1;
        if (clause.critical) {
          criticalGaps.push({
            clause: `${clause.clause_number}: ${clause.clause_title}`,
            severity: 'Critical Non-Conformity',
            remedy: clause.guidance,
          });
        }
        recommendations.push({
          clause: `${clause.clause_number}: ${clause.clause_title}`,
          status: 'Non-Compliant',
          severity: clause.critical ? 'Critical' : 'Important',
          remedy: clause.guidance,
        });
      }
    });

    const percentageScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    let readinessLevel = 'High Risk of Rejection';
    let readinessBadge = 'Needs Immediate Remediation';
    let eligibleToApply = false;

    if (percentageScore >= 80 && criticalGaps.length === 0) {
      readinessLevel = 'High Readiness (Ready for BIS Audit)';
      readinessBadge = 'Audit Ready';
      eligibleToApply = true;
    } else if (percentageScore >= 50) {
      readinessLevel = 'Moderate Readiness (Gaps Identified)';
      readinessBadge = 'Moderate Compliance';
      eligibleToApply = criticalGaps.length === 0;
    }

    const report = {
      standard_is_number,
      standard_title: checklistObj.title,
      readiness_score: percentageScore,
      readiness_level: readinessLevel,
      readiness_badge: readinessBadge,
      eligible_to_apply: eligibleToApply,
      summary: {
        total_clauses: clauses.length,
        compliant: compliantCount,
        partial: partialCount,
        non_compliant: nonCompliantCount,
        critical_gaps_count: criticalGaps.length,
      },
      critical_gaps: criticalGaps,
      recommendations: recommendations,
      generated_at: new Date().toISOString(),
    };

    return successResponse(res, report, 'Compliance evaluation generated successfully');
  } catch (err) {
    next(err);
  }
}
