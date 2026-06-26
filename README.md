# OpsNexa AI

OpsNexa AI is an AI-powered Operations Command Center that helps operations, service, and support teams convert Excel or CSV case reports into SLA risk insights, AI-generated summaries, escalation messages, War Room action plans, ROI dashboards, audit logs, and client-ready reports.

## Project Purpose

Many operations teams still manage daily case tracking through Excel reports, manual follow-ups, and repeated escalation messages. OpsNexa AI reduces manual effort by analyzing case data, identifying risk, and generating action-ready insights for managers.

## Key Features

- Excel / CSV report upload
- SLA risk analysis engine
- Live operations dashboard
- Case intelligence table
- AI daily operations summary
- AI escalation message generator
- Human approval workflow
- Audit log for approved/rejected AI actions
- AI War Room action plan
- ROI / value dashboard
- Client report center
- Export client report as PDF
- Demo reset and local data persistence

## Tech Stack

### Frontend
- React
- Vite
- React Router
- CSS

### Backend
- Node.js
- Express.js
- Multer
- XLSX
- Google Gemini AI

## Folder Structure

```txt
OpsNexa-AI
├── frontend
│   ├── src
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── backend
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── package.json
├── README.md
└── .gitignore