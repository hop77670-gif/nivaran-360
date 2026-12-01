# Nivaran-360: CM Helpline 181 Root-Cause Intelligence

## Project Overview
- **Name**: Nivaran-360: CM Helpline 181 Root-Cause Intelligence
- **Jurisdiction**: Department of Public Service Management, Government of Madhya Pradesh (Indore & Bhopal Urban Pilot)
- **Tech Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, `lucide-react` Icons
- **Goal**: De-identified multilingual root-cause clustering, <15-day reopen resolution-quality signals, cross-departmental dependency diagnosis, and human-in-the-loop officer feedback for CM Helpline 181.

## Live Preview & API Endpoints
- **Web Application Preview**: `https://3000-sbx-571231539a5d0b0bc60cf2578d8f36f8.sandbox.westus2-prod.sspark.ai`
- **GET `/` (App Router UI)**: Full interactive Officer Dashboard, Privacy & PII Redaction Guardrail toggle, Root-Cause Cluster Explorer, Explainable AI Card, Preventive Action Playbook, Live Officer Feedback Loop, and 60-Complaint Multilingual Dataset Table.
- **GET `/api/intelligence` (JSON API)**: Returns the complete structured JSON payload of 60 citizen complaints, 6 root-cause clusters, KPI metrics, and governance guardrails.

## Completed Features
1. **De-identified Dataset & Privacy/PII Redaction Guardrail**:
   - Mock dataset of **60 citizen complaints** in **Hindi (हिन्दी)**, **Hinglish**, and **English**.
   - Covers 6 key wards across **Indore** (*Ward 12 Vijay Nagar*, *Ward 18 Palasia*, *Ward 64 Rajwada*) and **Bhopal** (*Ward 4 MP Nagar*, *Ward 42 Arera Colony*, *Ward 80 Kolar Road*).
   - Covers **PHE (Water)**, **MPPKVVCL (Electricity)**, and **Nagar Nigam**.
   - Live **Privacy & PII Redaction Toggle** in the header that automatically masks citizen names, phone numbers, and plot numbers as `[REDACTED_PII]` to comply with DPDP & AI governance guardrails.
2. **Root-Cause Clustering & Resolution-Quality Review Signals**:
   - Groups duplicate and near-duplicate complaints by ward and taxonomy into **6 Root-Cause Clusters** (10 complaints each).
   - Flags clusters with repeated reopens within **15 days** as **Resolution-Quality Review Signals**.
   - Prominently displays the mandatory governance notice: **Advisory Only — No Automated Adverse Action Against Officers**.
3. **Officer Dashboard, Explainable AI Cards & Live Feedback Loop**:
   - **CM Helpline Success KPI Cards**:
     - Repeat Complaint Rate (`-34%`)
     - Time to Identify Emerging Issue (`4.2 hrs`)
     - Root-Cause Review Acceptance (`88%`, dynamically updated by Officer actions)
     - Action Closure Rate (`79%`, dynamically updated when Preventive Playbooks are scheduled)
   - **Explainable AI Card**: Clicking any cluster or complaint row loads its **Likely Root Cause**, **Cross-Department Dependency Link** (e.g., *PWD road digging causing PHE pipeline damage in Ward 12 Vijay Nagar*), and multi-step **Preventive Action Playbook** with role-wise SLAs.
   - **Officer Feedback Loop**: Interactive **Accept & Schedule Preventive Action** and **Flag Root-Cause for Review** buttons that update the **Root-Cause Review Acceptance** and **Action Closure Rate** metrics live and append to the Officer Audit Log.

## Running Locally / Sandbox
```bash
cd /home/user/webapp
npm run build
pm2 start ecosystem.config.cjs
```
