/**
 * Centralized API client for BIS Sahayak frontend.
 * Provides abstracted methods for standards, categories, AI chat, Auth, Certifications, and Admin.
 */

const BACKEND_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '';
export const API_BASE = BACKEND_URL ? `${BACKEND_URL}/api` : '/api';

/**
 * Helper to perform fetch requests with error handling
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Attach auth token if present in localStorage
  const token = localStorage.getItem('bis_auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';

    // Handle HTML/non-JSON responses (e.g., when API endpoint hits a static hosting 404/SPA route)
    if (!contentType.includes('application/json')) {
      const text = await response.text();
      if (text.startsWith('<!DOCTYPE') || text.includes('<html')) {
        throw new Error(
          'Backend server is unreachable or not configured. Please ensure the backend API is deployed and VITE_API_URL environment variable is set.'
        );
      }
      throw new Error(`Invalid response format from server (Status ${response.status})`);
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, error);
    throw error;
  }
}

/* ==========================================================================
   Standards API Methods
   ========================================================================== */

/**
 * Fetch paginated, filtered standards list
 * @param {Object} params - { search, category, year, page, limit, sort }
 */
export async function getStandards(params = {}) {
  const query = new URLSearchParams();
  
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params.year && params.year !== 'All') {
    query.set('year', params.year);
  }
  if (params.page) {
    query.set('page', params.page);
  }
  if (params.limit) {
    query.set('limit', params.limit);
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }

  const qs = query.toString();
  return request(`/standards${qs ? `?${qs}` : ''}`);
}

/**
 * Fetch list of standard categories with item counts
 */
export async function getCategories() {
  return request('/standards/categories');
}

/**
 * Fetch full standard details by ID
 * @param {number|string} id 
 */
export async function getStandardById(id) {
  return request(`/standards/${id}`);
}

/* ==========================================================================
   Authentication & User Profile API Methods
   ========================================================================== */

/**
 * Log in with email and password
 * @param {Object} credentials - { email, password }
 */
export async function loginUser(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

/**
 * Register a new user account
 * @param {Object} userData - { name, email, password, role }
 */
export async function signupUser(userData) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

/**
 * Fetch the current authenticated user's profile
 */
export async function getAuthUserProfile() {
  return request('/auth/me');
}

/**
 * Log out current user
 */
export async function logoutUser() {
  return request('/auth/logout', {
    method: 'POST',
  });
}

/* ==========================================================================
   User Saved Standards (Bookmarks) API Methods
   ========================================================================== */

/**
 * Fetch all saved standards for the logged-in user
 */
export async function getUserSavedStandards() {
  return request('/user/saved-standards');
}

/**
 * Save a standard to user's account bookmarks
 * @param {number|string} standardId 
 */
export async function saveUserStandard(standardId) {
  return request(`/user/saved-standards/${standardId}`, {
    method: 'POST',
  });
}

/**
 * Remove a standard from user's account bookmarks
 * @param {number|string} standardId 
 */
export async function unsaveUserStandard(standardId) {
  return request(`/user/saved-standards/${standardId}`, {
    method: 'DELETE',
  });
}

/**
 * Helper to get bookmarked standard IDs from localStorage
 */
export function getLocalBookmarks() {
  try {
    const saved = localStorage.getItem('bis_saved_standards');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

/**
 * Helper to toggle a bookmarked standard in localStorage
 */
export function toggleLocalBookmark(standardId) {
  try {
    const bookmarks = getLocalBookmarks();
    const id = Number(standardId);
    const index = bookmarks.indexOf(id);
    let updated;
    if (index > -1) {
      updated = bookmarks.filter((bId) => bId !== id);
    } else {
      updated = [...bookmarks, id];
    }
    localStorage.setItem('bis_saved_standards', JSON.stringify(updated));
    return { bookmarks: updated, isBookmarked: index === -1 };
  } catch (error) {
    console.error('Error updating bookmarks:', error);
    return { bookmarks: [], isBookmarked: false };
  }
}

/* ==========================================================================
   Admin & Analytics API Methods
   ========================================================================== */

/**
 * Fetch all registered users (Admin only)
 */
export async function getAdminUsers() {
  return request('/admin/users');
}

/**
 * Fetch system analytics and metrics (Admin only)
 */
export async function getAdminAnalytics() {
  return request('/admin/analytics');
}

/* ==========================================================================
   AI Chat & RAG API Methods
   ========================================================================== */

/**
 * Submit natural language question to RAG Assistant
 * @param {string} question 
 * @param {number|string|null} standardId 
 */
export async function sendChatMessage(question, standardId = null) {
  return request('/chat', {
    method: 'POST',
    body: JSON.stringify({
      question,
      ...(standardId ? { standardId: Number(standardId) } : {}),
    }),
  });
}

/**
 * Fetch chat history for logged-in user
 */
export async function getChatHistory() {
  return request('/chat/history');
}

/**
 * Clear chat history for logged-in user
 */
export async function clearChatHistory() {
  return request('/chat/history', {
    method: 'DELETE',
  });
}

/* ==========================================================================
   Local Chat Sessions Persistence (Guest & Member Multi-Turn Storage)
   ========================================================================== */

const LOCAL_SESSIONS_KEY = 'bis_sahayak_chat_sessions';

/**
 * Retrieve all local chat sessions
 */
export function getLocalChatSessions() {
  try {
    const data = localStorage.getItem(LOCAL_SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save or update a chat session
 * @param {Object} session - { id, title, createdAt, updatedAt, messages: [...] }
 */
export function saveLocalChatSession(session) {
  try {
    const sessions = getLocalChatSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);
    
    if (existingIndex > -1) {
      sessions[existingIndex] = {
        ...sessions[existingIndex],
        ...session,
        updatedAt: new Date().toISOString(),
      };
    } else {
      sessions.unshift({
        ...session,
        createdAt: session.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    // Keep up to 20 most recent sessions
    const trimmed = sessions.slice(0, 20);
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(trimmed));
    return trimmed;
  } catch (err) {
    console.error('Failed to save local chat session:', err);
    return [];
  }
}

/**
 * Delete a specific local chat session
 */
export function deleteLocalChatSession(sessionId) {
  try {
    const sessions = getLocalChatSessions();
    const filtered = sessions.filter((s) => s.id !== sessionId);
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(filtered));
    return filtered;
  } catch (err) {
    console.error('Failed to delete chat session:', err);
    return [];
  }
}

/**
 * Clear all local chat sessions
 */
export function clearAllLocalChatSessions() {
  try {
    localStorage.removeItem(LOCAL_SESSIONS_KEY);
    return [];
  } catch {
    return [];
  }
}

/* ==========================================================================
   Certifications & Licensing Verification API Methods
   ========================================================================== */

/**
 * Check and verify BIS ISI/CRS certifications
 * @param {Object} params - { q, license, company, standard, status, scheme }
 */
export async function checkCertification(params = {}) {
  const query = new URLSearchParams();
  
  if (params.q && params.q.trim()) {
    query.set('q', params.q.trim());
  }
  if (params.license && params.license.trim()) {
    query.set('license', params.license.trim());
  }
  if (params.company && params.company.trim()) {
    query.set('company', params.company.trim());
  }
  if (params.standard && params.standard.trim()) {
    query.set('standard', params.standard.trim());
  }
  if (params.status && params.status !== 'All') {
    query.set('status', params.status);
  }
  if (params.scheme && params.scheme !== 'All') {
    query.set('scheme', params.scheme);
  }

  const qs = query.toString();
  return request(`/certifications/check${qs ? `?${qs}` : ''}`);
}

/**
 * Submit a new BIS Certification Application (Manufacturer / Citizen)
 * @param {Object} applicationData - { company_name, product_details, target_is_number, factory_address, ... }
 */
export async function submitCertificationApplication(applicationData) {
  return request('/certifications/applications', {
    method: 'POST',
    body: JSON.stringify(applicationData),
  });
}

/**
 * Get Certification Applications (User gets own, Admin gets all)
 */
export async function getCertificationApplications() {
  return request('/certifications/applications');
}

/**
 * Update status of a certification application (Admin only)
 * @param {number|string} id 
 * @param {string} status - 'Pending' | 'Under Review' | 'Approved' | 'Rejected'
 * @param {string} [adminNotes]
 */
export async function updateApplicationStatus(id, status, adminNotes = '') {
  return request(`/certifications/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...(adminNotes ? { admin_notes: adminNotes } : {}) }),
  });
}

/**
 * Submit thumbs up/down rating for an AI response
 * @param {Object} feedbackData - { question, rating, comment }
 */
export async function sendChatFeedback(feedbackData) {
  return request('/chat/feedback', {
    method: 'POST',
    body: JSON.stringify(feedbackData),
  });
}

/* ==========================================================================
   Compliance Self-Assessment & Gap Analysis API Methods
   ========================================================================== */

/**
 * Fetch Clause-by-Clause Compliance Checklist for a standard
 * @param {number|string} standardId - e.g. 'IS 1293:2019' or standard ID number
 */
export async function getComplianceChecklist(standardId) {
  return request(`/compliance/checklist/${encodeURIComponent(standardId)}`);
}

/**
 * Evaluate manufacturer self-assessment questionnaire and generate readiness report
 * @param {Object} assessmentData - { standard_is_number, answers: { [clauseId]: 'compliant' | 'partial' | 'non_compliant' } }
 */
export async function submitComplianceAssessment(assessmentData) {
  return request('/compliance/assess', {
    method: 'POST',
    body: JSON.stringify(assessmentData),
  });
}



