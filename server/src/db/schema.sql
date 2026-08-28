-- BIS Sahayak SQLite Database Schema

PRAGMA foreign_keys = ON;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('public', 'manufacturer', 'admin')) DEFAULT 'public',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Standards Table (Indian Standards Knowledge Base)
CREATE TABLE IF NOT EXISTS standards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  is_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  scope TEXT NOT NULL,
  year_of_issue INTEGER NOT NULL,
  search_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast standards search & filtering
CREATE INDEX IF NOT EXISTS idx_standards_is_number ON standards(is_number);
CREATE INDEX IF NOT EXISTS idx_standards_category ON standards(category);
CREATE INDEX IF NOT EXISTS idx_standards_year ON standards(year_of_issue);

-- 3. Chat History Table
CREATE TABLE IF NOT EXISTS chat_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NULLABLE REFERENCES users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  cited_standard_ids TEXT DEFAULT '[]',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_chat_user ON chat_history(user_id);

-- 4. Certifications Table (ISI / CRS Records)
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  license_number TEXT NOT NULL UNIQUE,
  company_name TEXT NOT NULL,
  product TEXT NOT NULL,
  standard_is_number TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Active', 'Expired', 'Suspended')) DEFAULT 'Active',
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cert_license ON certifications(license_number);
CREATE INDEX IF NOT EXISTS idx_cert_company ON certifications(company_name);

-- 5. Certification Applications Table
CREATE TABLE IF NOT EXISTS certification_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  product_details TEXT NOT NULL,
  target_is_number TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Pending', 'Under Review', 'Approved', 'Rejected')) DEFAULT 'Pending',
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_app_user ON certification_applications(user_id);

-- 6. Saved Standards (Join Table for User Bookmarks)
CREATE TABLE IF NOT EXISTS saved_standards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  standard_id INTEGER NOT NULL REFERENCES standards(id) ON DELETE CASCADE,
  saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, standard_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_standards(user_id);

-- 7. Chat Feedback Table (Consumer & AI Quality Rating)
CREATE TABLE IF NOT EXISTS chat_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NULLABLE REFERENCES users(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  rating TEXT NOT NULL CHECK(rating IN ('helpful', 'unhelpful')),
  comment TEXT NULLABLE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_feedback_user ON chat_feedback(user_id);

