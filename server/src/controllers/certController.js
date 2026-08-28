import { query, get, run } from '../config/db.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Helper to compute validity days and scheme metadata
 */
function enrichCertRecord(record) {
  const now = new Date();
  const validUntil = new Date(record.valid_until);
  const diffTime = validUntil.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isSchemeCRS = record.license_number.toUpperCase().startsWith('CRS-');
  const isSchemeISI = record.license_number.toUpperCase().startsWith('CM/L-');

  let scheme = 'BIS Conformity Scheme';
  let schemeType = 'Standard';
  if (isSchemeISI) {
    scheme = 'ISI Mark Scheme I (Product Certification)';
    schemeType = 'ISI';
  } else if (isSchemeCRS) {
    scheme = 'Compulsory Registration Scheme (CRS - MeitY/BIS)';
    schemeType = 'CRS';
  }

  const isValid = record.status === 'Active' && daysRemaining > 0;

  return {
    ...record,
    scheme,
    scheme_type: schemeType,
    days_remaining: daysRemaining,
    is_valid: isValid,
    is_expiring_soon: isValid && daysRemaining <= 90,
  };
}

/**
 * Public Certification / License Lookup
 * Supports universal keyword `q`, or specific `license`, `company`, `standard`, `status`, `scheme`
 */
export async function checkCertification(req, res, next) {
  try {
    const { q, license, company, standard, status, scheme } = req.query;

    let sql = `
      SELECT 
        c.*, 
        s.id as standard_id, 
        s.title as standard_title, 
        s.category as standard_category,
        s.year_of_issue as standard_year
      FROM certifications c
      LEFT JOIN standards s ON LOWER(TRIM(c.standard_is_number)) = LOWER(TRIM(s.is_number))
      WHERE 1=1
    `;
    const params = [];

    // Universal query search
    if (q && q.trim()) {
      const term = `%${q.trim().toLowerCase()}%`;
      sql += ` AND (
        LOWER(c.license_number) LIKE ? 
        OR LOWER(c.company_name) LIKE ? 
        OR LOWER(c.product) LIKE ? 
        OR LOWER(c.standard_is_number) LIKE ?
        OR LOWER(COALESCE(s.title, '')) LIKE ?
      )`;
      params.push(term, term, term, term, term);
    }

    // Specific filters
    if (license && license.trim()) {
      sql += ' AND LOWER(c.license_number) LIKE ?';
      params.push(`%${license.trim().toLowerCase()}%`);
    }

    if (company && company.trim()) {
      sql += ' AND LOWER(c.company_name) LIKE ?';
      params.push(`%${company.trim().toLowerCase()}%`);
    }

    if (standard && standard.trim()) {
      sql += ' AND LOWER(c.standard_is_number) LIKE ?';
      params.push(`%${standard.trim().toLowerCase()}%`);
    }

    if (status && status.trim() && status !== 'All') {
      sql += ' AND LOWER(c.status) = ?';
      params.push(status.trim().toLowerCase());
    }

    if (scheme && scheme.trim() && scheme !== 'All') {
      if (scheme === 'ISI') {
        sql += " AND c.license_number LIKE 'CM/L-%'";
      } else if (scheme === 'CRS') {
        sql += " AND c.license_number LIKE 'CRS-%'";
      }
    }

    sql += ` ORDER BY 
      CASE WHEN c.status = 'Active' THEN 1 WHEN c.status = 'Suspended' THEN 2 ELSE 3 END ASC,
      c.valid_until DESC,
      c.id ASC
    `;

    const records = await query(sql, params);
    const enriched = (records || []).map(enrichCertRecord);

    return successResponse(res, enriched, `Found ${enriched.length} certification record(s)`);
  } catch (err) {
    next(err);
  }
}

/**
 * Submit New BIS Certification Application (Auth required)
 */
export async function submitApplication(req, res, next) {
  try {
    const { 
      company_name, 
      product_details, 
      target_is_number,
      factory_address,
      contact_person,
      contact_phone,
      production_capacity,
      test_facilities
    } = req.body;
    const userId = req.user.id;

    // Combine structured metadata into product_details if provided
    let combinedDetails = product_details.trim();
    const metaParts = [];
    if (factory_address) metaParts.push(`Factory Location: ${factory_address.trim()}`);
    if (contact_person) metaParts.push(`Contact Person: ${contact_person.trim()} (${contact_phone || 'N/A'})`);
    if (production_capacity) metaParts.push(`Production Capacity: ${production_capacity.trim()}`);
    if (test_facilities) metaParts.push(`Testing Lab Facilities: ${test_facilities.trim()}`);

    if (metaParts.length > 0) {
      combinedDetails += `\n\n--- Factory & QC Details ---\n${metaParts.join('\n')}`;
    }

    const result = await run(
      'INSERT INTO certification_applications (user_id, company_name, product_details, target_is_number, status) VALUES (?, ?, ?, ?, ?)',
      [userId, company_name.trim(), combinedDetails, target_is_number.trim(), 'Pending']
    );

    const created = await get(`
      SELECT a.*, s.id as standard_id, s.title as standard_title, s.category as standard_category
      FROM certification_applications a
      LEFT JOIN standards s ON LOWER(TRIM(a.target_is_number)) = LOWER(TRIM(s.is_number))
      WHERE a.id = ?
    `, [result.lastInsertRowid]);

    return successResponse(res, created, 'Certification application submitted successfully', 201);
  } catch (err) {
    next(err);
  }
}

/**
 * Get Applications (User gets own, Admin gets all)
 */
export async function getApplications(req, res, next) {
  try {
    const user = req.user;

    let sql = '';
    const params = [];

    if (user.role === 'admin') {
      sql = `
        SELECT 
          a.*, 
          u.name as applicant_name, 
          u.email as applicant_email,
          u.role as applicant_role,
          s.id as standard_id,
          s.title as standard_title,
          s.category as standard_category
        FROM certification_applications a 
        JOIN users u ON a.user_id = u.id 
        LEFT JOIN standards s ON LOWER(TRIM(a.target_is_number)) = LOWER(TRIM(s.is_number))
        ORDER BY 
          CASE WHEN a.status = 'Pending' THEN 1 WHEN a.status = 'Under Review' THEN 2 ELSE 3 END ASC,
          a.submitted_at DESC
      `;
    } else {
      sql = `
        SELECT 
          a.*,
          s.id as standard_id,
          s.title as standard_title,
          s.category as standard_category
        FROM certification_applications a 
        LEFT JOIN standards s ON LOWER(TRIM(a.target_is_number)) = LOWER(TRIM(s.is_number))
        WHERE a.user_id = ? 
        ORDER BY a.submitted_at DESC
      `;
      params.push(user.id);
    }

    const applications = await query(sql, params);
    return successResponse(res, applications, 'Applications retrieved');
  } catch (err) {
    next(err);
  }
}

/**
 * Update Application Status (Admin only)
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    const appId = parseInt(id, 10);
    if (isNaN(appId)) return next(new AppError('Invalid application ID', 400));

    const existing = await get('SELECT id, user_id, status FROM certification_applications WHERE id = ?', [appId]);
    if (!existing) return next(new AppError('Application not found', 404));

    await run(
      'UPDATE certification_applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, appId]
    );

    const updated = await get(`
      SELECT 
        a.*, 
        u.name as applicant_name, 
        u.email as applicant_email,
        s.id as standard_id,
        s.title as standard_title,
        s.category as standard_category
      FROM certification_applications a 
      JOIN users u ON a.user_id = u.id 
      LEFT JOIN standards s ON LOWER(TRIM(a.target_is_number)) = LOWER(TRIM(s.is_number))
      WHERE a.id = ?
    `, [appId]);

    return successResponse(res, updated, `Application status updated to ${status}`);
  } catch (err) {
    next(err);
  }
}
