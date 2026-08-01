# SRMIST Event Tracker

A full-stack, real-time event management dashboard designed for SRM Institute of Science and Technology. It synchronizes automatically with Google Sheets and allows administrators to import, manage, and track university events seamlessly.

## Features

- **Real-time Synchronization**: Built with Socket.IO to immediately reflect changes across all connected clients.
- **Google Sheets Integration**: Uses the Google Sheets API as the master data source, automatically keeping a master spreadsheet in sync.
- **Bulk Excel Import**: Drag-and-drop Excel file importing with automatic parsing of custom event formats and duplicate detection.
- **Interactive Dashboard**: Modern, responsive UI built with React, Tailwind CSS, and Recharts.
- **Role-Based Access Control**:
  - `ADMIN`: Can add, edit, delete, import events, and manage all records.
  - `VIEWER`: Read-only access to view the event tables and calendar without editing privileges.
- **Calendar View**: Comprehensive calendar interface to visualize event distributions.

---

## Prerequisites

- Node.js (v18 or higher)
- A Google Cloud Platform (GCP) Account with the **Google Sheets API** enabled
- A Google Service Account (`credentials.json`)
- A Master Google Spreadsheet

## Google Sheets & Service Account Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project and enable the **Google Sheets API**.
3. Create a **Service Account** under APIs & Services > Credentials.
4. Generate a JSON Key for the Service Account and download it.
5. Rename the downloaded file to `credentials.json` and place it in the `backend/` directory of this project.
6. Create a new Google Spreadsheet.
7. Share the spreadsheet with the `client_email` found in your `credentials.json` file, granting **Editor** access.
8. Copy the Spreadsheet ID from the URL (the long string between `/d/` and `/edit`).

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Event2
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_super_secret_jwt_key
SPREADSHEET_ID=your_master_google_spreadsheet_id
```

Run the initial setup script to format your Google Sheet with the necessary tabs and columns:
```bash
node setup-sheet.js
```
*(This will automatically create `Events`, `EventMappings`, and `Users` tabs, along with a default `admin` and `viewer` user).*

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup

In a new terminal window:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## Deployment

### Backend Deployment (Render, Heroku, etc.)
- Set all environment variables (`PORT`, `FRONTEND_URL`, `JWT_SECRET`, `SPREADSHEET_ID`).
- *Important:* Since `credentials.json` is in `.gitignore`, you should either:
  1. Encode the JSON as a base64 string and pass it as an environment variable (e.g., `GOOGLE_CREDENTIALS_BASE64`), modifying `googleSheets.service.ts` to decode it.
  2. Use a secrets manager provided by your hosting platform.
- Build command: `npm run build`
- Start command: `npm start`

### Frontend Deployment (Vercel, Netlify, etc.)
- Set environment variables (`VITE_API_URL`, `VITE_SOCKET_URL`) to point to your deployed backend URL.
- Build command: `npm run build`
- Output directory: `dist`

---

## Architecture Overview

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Query, Socket.IO Client, Recharts.
- **Backend**: Node.js, Express, Socket.IO, Googleapis, Multer, XLSX.
- **Database**: Google Sheets (used as the primary database).
