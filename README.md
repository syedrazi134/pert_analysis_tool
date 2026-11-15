# Cost Analysis & Variance Tracking Tool (MERN + AI)

A production-ready full-stack application built with **Node.js, Express, TypeScript, MongoDB, React, Chart.js, and Google Gemini AI**.

---

## 🌟 Key Features

1. **Dual Ingestion**: Add cost line items manually via interactive form or upload CSV/Excel files (with drag-and-drop).
2. **Automated Calculations**: Computes Variance ($\text{Actual} - \text{Estimated}$) and Percentage Variance ($\%$) on every entry with aggregate metrics.
3. **Interactive Charts**:
   - **Grouped Bar Chart**: Estimated vs. Actual cost breakdown by category.
   - **Line Chart**: Chronological variance progression with high-variance anomaly callouts (>25%).
4. **AI-Powered Financial Insights**:
   - Integrated with **Google Gemini 1.5 Flash** for deep executive summaries, risk identification, and actionable budget guidance.
   - Includes a deterministic **Local Financial Intelligence Engine** fallback so analysis is always functional even without an API key.
5. **Multi-Format Export**:
   - **Formatted PDF Report**: Clean multi-page PDF generation via PDFKit with title banners, executive KPI summary cards, and anomaly flags.
   - **CSV Export**: Standard CSV download for Excel/spreadsheet tools.

---

## 🚀 Quick Start (One-Click)

### Option A: Using Windows Launcher
Simply double-click or run:
```powershell
.\run-dev.bat
# or in PowerShell:
.\run-dev.ps1
```
This automatically verifies MongoDB, starts the backend and frontend dev servers in separate windows, and opens `http://localhost:5173` in your default browser!

---

### Option B: Manual Step-by-Step

#### 1. Start MongoDB
If local MongoDB isn't running as a service, start it using the pre-configured script:
```powershell
npm run mongo
# or start mongod with your local data directory
"C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath ./backend/data/db
```
*(Alternatively, configure a cloud MongoDB Atlas URI in `backend/.env`)*

#### 2. Start Backend
In a terminal:
```powershell
cd backend
npm run dev
```
Backend runs at: `http://localhost:5000`

#### 3. Start Frontend
In a second terminal:
```powershell
cd frontend
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## ⚙️ Configuration (`backend/.env`)

```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cost_analysis
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

- To enable Google Gemini Cloud AI, generate an API key at [Google AI Studio](https://aistudio.google.com/) and paste it into `GEMINI_API_KEY`.
- If left as default, the built-in Local Financial Intelligence Engine will automatically provide financial insights.

> **Security:** Never commit `.env` files or API keys. The documented MongoDB configuration is for local development only. Use authentication, HTTPS, restricted CORS, and secure secret management before deploying to production.

---

## 🧪 Testing with Sample Data

A pre-formatted sample dataset [`sample_costs.csv`](./sample_costs.csv) is included in the project root:
- Drag and drop `sample_costs.csv` into the **Upload File** dropzone on the web UI.
- All metrics, charts, anomaly indicators (⚠️), and AI analysis will instantly populate.
