# BIS Sahayak (भारतीय मानक सहायक) 🇮🇳
### AI-Powered Intelligent Assistant for Indian Standards & BIS Services

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1.0-646CFF.svg)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.21.2-green.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57.svg)](https://sqlite.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Government_Open_Data-orange.svg)]()

**BIS Sahayak** is a state-of-the-art GovTech AI intelligence platform engineered for the **Bureau of Indian Standards (BIS)**. It provides instant technical insights into 30+ mandatory Indian Standards (IS Codes), authentic ISI/CRS mark license verifications, manufacturer conformity assessment application workflows, and natural language AI consultation.

---

## 🌟 Key Capabilities & Features

### 1. 🔍 Indian Standards Knowledge Base Explorer
- Search and filter authentic Indian Standards across **Electrical Safety, Food Safety, Construction Materials, Automotive, Medical Equipment, and Renewable Energy**.
- Filter by Category, Year of Issue, and full-text keyword search.
- **Side-by-Side Standards Comparison Dock & Modal**: Compare up to 3 standard specifications simultaneously with delta highlighting and instant comparison reports.
- **Rich Standard Factsheet Modal**: Inspect full technical scope, permissible testing thresholds, quality control orders (QCO), and print official factsheets.

### 2. 🤖 RAG-Powered AI Technical Assistant
- Natural language compliance consultation powered by **Google Gemini API** with local semantic embedding search fallback.
- **Grounded Citations**: Every AI response cites relevant IS codes with interactive preview chips.
- **Contextual Inquiry**: Seamlessly ask questions locked to a specific standard.
- **Multi-Turn Session History**: Guest and member chat history storage with instant resume capabilities.

### 3. 🛡️ ISI & CRS License Verification Portal
- Search and verify authentic **ISI Marks (Scheme-I)** and **CRS Electronics Registrations** by license number (e.g. `CM/L-8400123456`), company name (`Tata Steel`, `Samsung`, `Polycab`, `Bisleri`), product name, or IS code.
- **Official Digital Verification Certificate Slip**: Government of India / BIS-styled printable certificate with QR authenticity watermark and cryptographic verification token.
- **Counterfeit / Fraud Reporting Modal**: Form for citizens to report unauthorized ISI marks with tracking reference IDs (`BIS-ENF-XXXXXX`).

### 4. 📝 Interactive 4-Step Certification Application Wizard
- **Step 1: Company Profile** (Legal name, plant address, contact person & phone).
- **Step 2: Product & Standard Specification** (Target IS code selection with searchable database, product model details, production capacity).
- **Step 3: Quality Control & Lab Facilities** (In-house test equipment checklist, calibration certificates, QA manager details).
- **Step 4: Review & Legal Declaration** (Preview, terms acceptance, and instant submission).

### 5. 📊 Multi-Role User & Admin Dashboard
- **Role-Aware Workspaces**:
  - **Public Citizens**: Bookmarked standards, past AI inquiries, public application tracking.
  - **Industry Manufacturers**: 4-stage application pipeline tracker (`1. Submitted` ➔ `2. Document Review` ➔ `3. Lab Testing` ➔ `4. License Granted`), compliance manager.
  - **BIS Administrators**: Live system analytics, top consulted standards leaderboard, application approval portal with status updater dropdown (`Pending`, `Under Review`, `Approved`, `Rejected`), user directory.

### 6. 🌐 Bilingual (English ↔ Hindi 🇮🇳) Support
- Instant bilingual language switcher in the navigation bar (`EN` | `हिंदी`).
- Localized interface terminology and bilingual AI consultation capabilities.

### 7. 🎙️ Voice AI Input & Speech Synthesis
- **Voice Microphone Search**: Speak queries in Hindi or English using browser Speech Recognition.
- **Text-to-Speech Audio Reader**: Listen to spoken AI answers with native speech synthesis.
- **AI Answer Feedback**: Rate responses as helpful/unhelpful to improve service quality.

### 8. 🛡️ Smart Compliance Self-Assessment & Gap Analysis Engine (`/compliance`)
- **Clause-by-Clause Evaluation**: Interactive technical checklists for Indian Standards (Electrical, Construction, Food, Automotive, Renewable Energy).
- **Live Readiness Gauge (0-100%)**: Evaluates manufacturer responses, flags critical non-conformities, and calculates certification readiness.
- **Gap Remediation Action Plan**: Tailored advice on testing equipment, calibration protocols, and quality controls to close gaps before formal audit.
- **Printable Audit Report**: Export comprehensive compliance readiness factsheets for plant audits.
- **QR Code & Barcode Packaging Scanner**: Camera and sample label scanner on `/certifications` to decode and verify physical packaging marks in real time.

---


## 🏗️ Architecture & Tech Stack

```
AI-powered Intelligent Assistant/
├── client/                     # Frontend Application (React + Vite)
│   ├── src/
│   │   ├── components/         # UI Components (auth, chat, layout, standards, ui)
│   │   ├── context/            # AuthContext, LanguageContext
│   │   ├── hooks/              # Custom React Hooks
│   │   ├── pages/              # Home, Standards, Chat, CertChecker, Dashboard, Auth
│   │   ├── services/           # Centralized API Client
│   │   └── utils/              # Translations & Helpers
│   └── vite.config.js          # Vite configuration with /api proxy
│
└── server/                     # Backend REST API (Node.js + Express)
    ├── src/
    │   ├── config/             # DB & Environment Configuration
    │   ├── controllers/        # Standards, Chat, Certifications, Auth, Admin
    │   ├── db/                 # SQLite Database, Schema, Seed Data
    │   ├── middleware/         # Auth, Roles, Rate Limiting, Validation, Logger
    │   ├── routes/             # Express API Endpoints
    │   ├── schemas/            # Zod Validation Schemas
    │   ├── services/           # Gemini RAG AI & Semantic Search Engine
    │   └── tests/              # Node Test Suite (Unit & E2E Tests)
    └── package.json
```

---

## ⚡ Quick Start & Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Backend Server Setup
```bash
cd server
npm install
npm run seed     # Initialize SQLite database with authentic IS codes & mock licenses
npm run dev      # Starts backend on http://localhost:5000
```

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev      # Starts Vite frontend on http://localhost:5173
```

---

## 🔑 Demo Accounts for Testing

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **BIS Administrator** | `admin@bis.gov.in` | `AdminPassword@123` | Full analytics oversight, application status approval, user directory management |
| **Industry Manufacturer** | `manufacturer@tata.com` | `Manufacturer@123` | Submit BIS applications, track conformity stages, view standards |
| **Citizen / Consumer** | `citizen@example.com` | `Citizen@123` | Search standards, bookmark IS codes, ask AI assistant, verify licenses |

> 💡 *Tip: You can use the **Quick Demo Login** cards on the `/login` page to sign in with one click.*

---

## 📡 API Reference Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System and database health check |
| `POST` | `/api/auth/login` | Public | User authentication & JWT issuance |
| `POST` | `/api/auth/signup` | Public | User account registration |
| `GET` | `/api/auth/me` | Auth | Get current authenticated user profile |
| `GET` | `/api/standards` | Public | Search and paginate Indian Standards |
| `GET` | `/api/standards/:id` | Public | Get complete standard specifications |
| `POST` | `/api/chat` | Public / Auth | Submit natural language question to RAG AI |
| `GET` | `/api/chat/history` | Auth | Get past AI inquiry log |
| `POST` | `/api/chat/feedback` | Public / Auth | Submit satisfaction rating for AI answer |
| `GET` | `/api/compliance/checklist/:standardId` | Public | Get clause-by-clause checklist & test criteria |
| `POST` | `/api/compliance/assess` | Public / Auth | Evaluate self-assessment & generate gap analysis |
| `GET` | `/api/certifications/check` | Public | Verify ISI / CRS licenses by license, company, or query |
| `POST` | `/api/certifications/applications` | Auth | Submit new BIS certification application |
| `GET` | `/api/certifications/applications` | Auth | Get user/manufacturer applications (Admin gets all) |
| `PATCH` | `/api/certifications/applications/:id/status` | Admin | Update application status (`Pending` ➔ `Approved`) |
| `GET` | `/api/admin/analytics` | Admin | System counters, popularity gauges, user distribution |
| `GET` | `/api/admin/users` | Admin | List all registered users |

---

## 🧪 Running Automated Tests

Run the complete backend unit and integration test suite:
```bash
cd server
npm test
```

Build the production frontend bundle:
```bash
cd client
npm run build
```

---

## 🇮🇳 Jai Hind • National Standards for Quality & Safety
Developed with excellence for the Bureau of Indian Standards Knowledge Intelligence Initiative.
