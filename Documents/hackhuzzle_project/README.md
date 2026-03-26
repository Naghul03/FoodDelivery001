# ClinervaAI – Intelligent Healthcare Assistant Platform

A modern full-stack healthcare platform with AI-powered report analysis, Doctor & Patient portals.

## 🚀 Quick Start

### 1. Database Setup (MySQL)
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend Setup
```bash
cd backend
# Edit .env — add your Gemini API key (optional, mock AI works without it)
npm install
node server.js
```

Backend runs at: **http://localhost:5000**

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔑 AI Configuration (`.env`)

```env
GEMINI_API_KEY=your_key_here   # Optional — mock AI works without this
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=clinerva_ai
PORT=5000
```

> If `GEMINI_API_KEY` is missing or invalid, the system **automatically switches to Mock AI** — no manual change needed.

---

## 🏥 Portals

| Portal | URL | Login Fields |
|---|---|---|
| Doctor | `http://localhost:5173/doctor/login` | Doctor ID, Name, Hospital, Location |
| Patient | `http://localhost:5173/patient/login` | Phone, Name, Location |

### Demo Doctor Login
- Doctor ID: `DOC001`
- Name: `Dr. Arun Kumar`
- Hospital: `Apollo Hospital`
- Location: `Chennai`

### Demo Patient Login
- Phone: `9876543210`
- Name: `Ravi Shankar`
- Location: `Chennai`

---

## 🧠 Features

**Doctor Portal**
- Dashboard with live stats
- New Patient registration + report upload
- AI Report Analysis (risk score, abnormal values, drug interactions)
- Patient Records (searchable)
- Per-patient dashboard with approve/send report controls
- Queue Management (FCFS token system)

**Patient Portal**
- Book Appointment (get queue token + wait time)
- My Reports (upload, AI analysis, multilingual explanation, voice TTS)
- AI Health Assistant (chat, doctor-approved data only)
- Doctor Review (approved reports + prescriptions)

---

## 📁 Structure

```
hackhuzzle_project/
  backend/     → Node.js + Express + MySQL
  frontend/    → React + Vite + Tailwind + Framer Motion
```
