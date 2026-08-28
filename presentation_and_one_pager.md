# BIS Sahayak (भारतीय मानक सहायक) 🇮🇳
## Presentation Script, Executive One-Pager & Architecture Reference

---

## ⏱️ Part 1: 5-Minute Live Demo Presentation Script

*Use this exact script and action sequence for your project demo or final viva.*

---

### **[0:00 - 0:45] Introduction & Problem Statement**
* **Screen**: Landing Page (`http://localhost:5173/`)
* **Speaker Script**:
  > *"Good morning, respected evaluators. Today, I am proud to present **BIS Sahayak (भारतीय मानक सहायक)** — an AI-powered GovTech intelligence platform built for the Bureau of Indian Standards.*
  > 
  > *India has over 21,000 Indian Standards (IS Codes), but for consumers, MSMEs, and manufacturers, understanding compliance rules, verifying authentic ISI marks, and navigating technical certification manuals has always been slow, technical, and fragmented.*
  > 
  > *BIS Sahayak solves this by providing a unified, RAG-grounded AI assistant, real-time license verification, side-by-side standards comparison, and an interactive clause-by-clause compliance gap auditor."*

---

### **[0:45 - 1:45] Feature 1: Standards Knowledge Explorer & Side-by-Side Comparison**
* **Screen**: Click **"Standards Search"** (`/standards`)
* **Action**:
  1. Filter by category (e.g. *Electrical Safety* or *Construction*).
  2. Click **"Compare"** on `IS 1293:2019` and `IS 694:2010`.
  3. Open the Compare Dock and click **"Open Side-by-Side Comparison"**.
  4. Click **"View Specifications"** on `IS 1293:2019` and show the **Print Factsheet** button.
* **Speaker Script**:
  > *"First, our **Standards Explorer** indexes authentic Indian Standards across electrical, food safety, construction, automotive, and renewable energy sectors.*
  > 
  > *Notice our **Side-by-Side Comparison Dock**: manufacturers can select multiple standards and immediately see a structured comparison of scope, voltage ratings, and testing criteria to decide which standard applies to their product. We also provide one-click **Official Printable Factsheets** for offline plant audits."*

---

### **[1:45 - 2:45] Feature 2: RAG-Powered AI Assistant with Voice & Grounded Citations**
* **Screen**: Click **"AI Assistant"** (`/chat`)
* **Action**:
  1. Click the **Microphone** icon (Web Speech API) or click a suggestion pill like *"What are the mandatory testing parameters for IS 1293?"*
  2. Point out the **Verifiable IS Grounding Badge** and cited standard chips (`IS 1293:2019`).
  3. Click **"Listen"** (Volume icon) to demonstrate native Speech Synthesis.
  4. Click **Thumbs Up** to show real-time user feedback logging.
  5. Toggle the language switcher in the Navbar to **"हिंदी 🇮🇳"** and back to show full bilingual support.
* **Speaker Script**:
  > *"Next is our **RAG-Powered AI Assistant**. Unlike generic AI chatbots, BIS Sahayak grounds its responses in verified Indian Standards database embeddings, completely preventing hallucination.*
  > 
  > *Every answer provides clickable citations to the exact IS code. It supports **Web Speech Voice Input** for accessibility, **Text-to-Speech audio reading**, and instant **Bilingual English ↔ Hindi localization** designed for citizens across India."*

---

### **[2:45 - 3:30] Feature 3: ISI / CRS License Verification & Packaging QR Scanner**
* **Screen**: Click **"License Checker"** (`/certifications`)
* **Action**:
  1. Click **"Scan Label"** to open the interactive QR & Packaging Barcode Scanner.
  2. Click a quick sample (e.g. *Havells Socket Packaging `CM/L-8400123456`* or *Tata Steel `CM/L-7200984512`*).
  3. Click **"Verify Certificate"** to open the official Government-styled Digital Verification Certificate with QR authenticity stamp.
  4. Mention the **Report Misuse / Fraud** modal for counterfeit enforcement.
* **Speaker Script**:
  > *"For consumer protection and market surveillance, our **License Checker** validates authentic ISI Mark (Scheme-I) and CRS Electronics licenses in real time.*
  > 
  > *Users can use our **Packaging QR Scanner** to simulate scanning physical product packaging. If a license is expired or fraudulent, citizens can immediately file an enforcement report with an auto-generated tracking ticket."*

---

### **[3:30 - 4:15] Feature 4: Smart Compliance Self-Assessment & Gap Analysis Engine**
* **Screen**: Click **"Compliance Auditor"** (`/compliance`)
* **Action**:
  1. Select `IS 1293:2019` or `IS 1786:2008`.
  2. Toggle a few clauses between *Compliant*, *Partial*, and *Non-Compliant*.
  3. Click **"Generate Gap Analysis & Readiness Score"**.
  4. Show the **Readiness Score Gauge (e.g. 85% Audit Ready)**, Critical Gaps, and Actionable Remediation Plan.
* **Speaker Script**:
  > *"For manufacturers and MSMEs, we built the **Smart Compliance Auditor**. It breaks down complex standards into clause-by-clause checklists — covering high-voltage breakdown, flame retardance, and drop tests.*
  > 
  > *The engine computes a weighted **Readiness Score (0-100%)**, flags critical non-conformities, and generates a tailored corrective action plan with required lab testing equipment so manufacturers can prepare before their official BIS factory audit."*

---

### **[4:15 - 5:00] Feature 5: Multi-Role Dashboard & Application Pipeline**
* **Screen**: Click **"Dashboard"** (`/dashboard`)
* **Action**:
  1. Show the **Saved Standards** and **AI Inquiry History** tabs.
  2. Switch role via top demo card to **Manufacturer** and show the 4-step **"Apply for BIS Certification"** wizard and pipeline tracker.
  3. Switch to **Gov Admin** and show the live **Analytics Counters**, **Leaderboard**, and **Application Status Review Portal**.
* **Speaker Script**:
  > *"Finally, our **Multi-Role Dashboard** caters to Citizens, Manufacturers, and BIS Administrators.*
  > 
  > *Manufacturers have a 4-step digital application wizard and a 4-stage pipeline tracker. BIS Administrators have full oversight with live analytics, popular standards leaderboards, and an application review portal with real-time status updating.*
  > 
  > *In summary, BIS Sahayak bridges the gap between Indian Standards, industry manufacturers, and citizens. Thank you, and I am now open to questions."*

---

## 📄 Part 2: Executive Project One-Pager

### **Project Title**:
**BIS Sahayak (भारतीय मानक सहायक) — AI-Powered Intelligent Assistant for Indian Standards & BIS Services**

### **Problem Statement**:
Understanding technical compliance standards, identifying applicable IS codes, verifying authentic ISI/CRS licenses on consumer goods, and preparing for BIS factory audits is currently manual, complex, and fragmented. Citizens cannot easily distinguish authentic ISI marks from counterfeits, and MSMEs struggle with technical compliance manuals.

### **Solution**:
A centralized GovTech AI intelligence portal that combines:
1. **RAG-Grounded AI Technical Assistant** with verifiable IS code citations.
2. **Interactive Standards Explorer & Side-by-Side Comparison Dock**.
3. **ISI / CRS License Verification Portal & Packaging QR Scanner**.
4. **Smart Compliance Self-Assessment & Gap Analysis Engine**.
5. **Multi-Role User & Admin Dashboard** with a 4-step application wizard.
6. **Bilingual (English ↔ Hindi)** and **Voice Web Speech** accessibility.

---

### **Technology Stack**:
* **Frontend**: React 18 (Vite SPA), Tailwind CSS, Lucide Icons, Web Speech API (`SpeechRecognition` & `SpeechSynthesis`).
* **Backend**: Node.js, Express REST API, Helmet, CORS, Express Rate Limit, Zod Schema Validation.
* **Database**: SQLite3 via `sql.js` with persistent atomic storage and relational foreign keys.
* **AI & RAG Engine**: Google Gemini API integration with semantic embedding fallback and prompt grounding.
* **Security & Auth**: JWT (JSON Web Tokens), bcryptjs password hashing, role-based access control (`public`, `manufacturer`, `admin`).

---

## 🏛️ Part 3: System Architecture Diagram

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (React 18 + Vite SPA)"]
        UI_Home["Landing & Knowledge Portal"]
        UI_Search["Standards Explorer & Compare Dock"]
        UI_Chat["RAG AI Assistant (Voice + Audio)"]
        UI_Cert["License Checker & QR Scanner"]
        UI_Compliance["Compliance Gap Auditor"]
        UI_Dash["Role Dashboard & Application Wizard"]
        LangContext["Language Context (English / Hindi 🇮🇳)"]
    end

    subgraph APILayer ["Backend REST API (Node.js + Express)"]
        Router["Express Router & Rate Limiter"]
        AuthMiddleware["JWT & RBAC Middleware"]
        
        subgraph Controllers ["Controllers & Services"]
            StandardsCtrl["Standards Controller"]
            ChatCtrl["Chat & Feedback Controller"]
            CertCtrl["Certifications & Licenses Controller"]
            ComplianceCtrl["Compliance & Gap Analysis Controller"]
            AdminCtrl["Admin & Analytics Controller"]
            RAGEngine["RAG AI & Embedding Engine"]
        end
    end

    subgraph DataLayer ["Persistence & External Services"]
        SQLiteDB[("SQLite Database (sql.js)\n• Standards & Clauses\n• Users & Sessions\n• Certifications & Licenses\n• Applications & Feedback")]
        GeminiAPI["Google Gemini API\n(LLM & Embedding Grounding)"]
    end

    %% Flow Connections
    ClientLayer -->|HTTPS REST / JSON| Router
    Router --> AuthMiddleware
    AuthMiddleware --> Controllers
    
    StandardsCtrl --> SQLiteDB
    CertCtrl --> SQLiteDB
    ComplianceCtrl --> SQLiteDB
    AdminCtrl --> SQLiteDB
    ChatCtrl --> RAGEngine
    RAGEngine --> GeminiAPI
    RAGEngine --> SQLiteDB
```

---

## 🎯 Part 4: Top Viva / Examination Q&A Cheat Sheet

| Question | Recommended Answer |
| :--- | :--- |
| **Q1: How do you prevent AI hallucinations in technical answers?** | *"We implement Retrieval-Augmented Generation (RAG). Before querying the LLM, the backend queries our SQLite standards database for relevant IS specifications, injects the exact technical requirements into the system prompt context, and instructs the model to only answer using cited standards."* |
| **Q2: Why did you choose SQLite with `sql.js`?** | *"SQLite via `sql.js` allows a zero-configuration, in-process relational database that runs consistently across all platforms without external database server dependencies, while providing full SQL query power, joins, foreign keys, and atomic file persistence."* |
| **Q3: How does the Compliance Readiness Score work?** | *"Each standard clause is assigned a weighted value based on safety criticality. When a manufacturer evaluates their plant (Compliant = 100%, Partial = 50%, Non-Compliant = 0%), the engine calculates the weighted score, flags critical non-conformities, and generates targeted remediation advice."* |
| **Q4: How is voice recognition and speech synthesis implemented?** | *"We use the standard Web Speech API natively built into modern browsers: `webkitSpeechRecognition` for microphone transcription in English (`en-IN`) and Hindi (`hi-IN`), and `window.speechSynthesis` with `SpeechSynthesisUtterance` for text-to-speech audio reading."* |
| **Q5: How are user roles protected?** | *"Authentication uses signed JWT tokens with expiry stored in HTTP/Auth headers. Middleware checks the role (`admin`, `manufacturer`, `public`) on protected endpoints (such as `PATCH /api/certifications/applications/:id/status` which is restricted to administrators)."* |
