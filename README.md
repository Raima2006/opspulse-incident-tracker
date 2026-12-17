# OpsPulse — Incident & Runbook Management Platform

OpsPulse is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application built to track operational incidents, surface actionable runbooks, and maintain persistent state backed by **MongoDB Atlas**.

---

## Table of Contents

- [Overview](#overview)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Repository Structure](#repository-structure)
- [Environment Configuration](#environment-configuration)
- [Local Installation & Setup](#local-installation--setup)
- [Database Seeding](#database-seeding)
- [API Endpoints & Routing](#api-endpoints--routing)
- [Security & Repository Hygiene](#security--repository-hygiene)
- [Troubleshooting](#troubleshooting)

---

## Overview

Modern engineering teams need a clear, centralized place to log service incidents, monitor active issues, and link standard operating procedures (runbooks) to recurring failure modes. OpsPulse provides a clean React client paired with a Node.js/Express REST API and MongoDB Atlas persistence, along with a standalone seeding script to initialize sample operational records quickly.

### Key Capabilities

- **Incident Lifecycle Tracking:** Create, view, filter, and update operational incidents with persistent storage in MongoDB Atlas.
- **Runbook Integration:** Associate operational guidance and response steps with incidents via dedicated backend runbook routes (`routes/runbookRoutes.js`).
- **Database Seeding:** Populate initial sample incident and runbook data on demand using `server/seed.js` for rapid local testing and assessment demos.
- **Environment-Driven Configuration:** Separates database connection strings and runtime ports into environment variables (`server/.env`) excluded from version control.

---

## Architecture & Tech Stack

| Layer | Technology | Role in OpsPulse |
| :--- | :--- | :--- |
| **Frontend** | React (Vite), JavaScript, HTML5, CSS3 | Interactive user interface for viewing and managing incidents and runbooks (`client/`) |
| **Backend** | Node.js, Express.js | REST API server, middleware, and route handlers (`server/server.js`, `routes/`) |
| **Database** | MongoDB Atlas (Mongoose / MongoDB Driver) | Cloud-hosted persistent document store for incidents and runbooks |
| **Tooling** | npm, Git, GitHub | Dependency management, database seeding (`seed.js`), and version control |

---

## Repository Structure

```text
opspulse-incident-tracker/
├── client/                     # React frontend application
│   ├── src/                    # UI components, pages, and client logic
│   ├── index.html              # Vite HTML entry point
│   └── package.json            # Frontend dependencies and scripts
├── server/                     # Express backend service
│   ├── routes/
│   │   ├── incidentRoutes.js   # CRUD & incident-related API routes
│   │   └── runbookRoutes.js    # Runbook retrieval & management routes
│   ├── seed.js                 # Standalone script to seed sample database records
│   ├── server.js               # Express app initialization, middleware, and DB connection
│   └── package.json            # Backend dependencies and scripts
├── .gitignore                  # Excludes node_modules, .env files, and build artifacts
└── README.md                   # Project documentation
```
---

## Environment Configuration

The backend requires a `.env` file inside `server/` (which is ignored by `.gitignore` and should never be committed).

### `server/.env` Template

```env
MONGO_URI=mongodb+srv://<username>:<encoded_password>@<cluster-host>/<database_name>?retryWrites=true&w=majority
PORT=5000
```

### Important URI Encoding Rule

If your MongoDB Atlas database user password contains reserved URI characters—such as `@`, `#`, `%`, `&`, `/`, `:`, or `?`—you must **URL-encode** them in `MONGO_URI` so connection string parsers and SRV/DNS resolution do not fail:

- `@` -> `%40`

Example:
- Raw password: `my@pass`
- Encoded in `MONGO_URI`: `my%40pass`

---

## Local Installation & Setup

### Prerequisites

- **Node.js** (LTS recommended) and **npm** installed
- A **MongoDB Atlas** cluster with a database user created and network access (IP allowlist) configured for your machine

### Step 1: Clone the Repository

```bash
git clone [https://github.com/Raima2006/opspulse-incident-tracker.git](https://github.com/Raima2006/opspulse-incident-tracker.git)
cd opspulse-incident-tracker
```

### Step 2: Install Backend Dependencies & Configure `.env`

```bash
cd server
npm install
```

Create `server/.env` with your valid `MONGO_URI` and `PORT` values (see [Environment Configuration](#environment-configuration)).

### Step 3: Install Frontend Dependencies

Open a new terminal in the repository root:

```bash
cd client
npm install
```

### Step 4: Run the Application

1. **Start the Backend Server** (from `server/`):

```bash
npm run dev
```

*(Or `node server.js` depending on the scripts defined in `server/package.json`.)*

2. **Start the Frontend Dev Server** (from `client/`):

```bash
npm run dev
```

Open the frontend URL displayed in the terminal (by default `http://localhost:5173/`) in your browser.

---

## Database Seeding

To populate MongoDB Atlas with initial sample records for testing or demonstration:

```bash
cd server
node seed.js
```

Re-running `node seed.js` should be checked against your seeding script logic to confirm whether it clears existing records first or appends new ones, ensuring your test database stays in the exact state you expect.

---

## API Endpoints & Routing

Backend routing is modularized under `server/routes/` and mounted in `server/server.js`:

- **Incidents (`server/routes/incidentRoutes.js`):** Handles listing, creating, updating, and managing incident records stored in MongoDB Atlas.
- **Runbooks (`server/routes/runbookRoutes.js`):** Handles runbook endpoints associated with operational response workflows.

Refer to `server/server.js`, `server/routes/incidentRoutes.js`, and `server/routes/runbookRoutes.js` for the exact base paths, request payloads, and response schemas.

---

## Security & Repository Hygiene

To keep credentials safe and the repository lightweight:

- **Never commit `.env` files:** `server/.env` and any local environment files contain sensitive database credentials and are excluded via `.gitignore`.
- **Never commit `node_modules/`:** Dependencies are reinstalled locally via `npm install` in `server/` and `client/`.
- **MongoDB Atlas Network Access:** Restrict IP access appropriately in MongoDB Atlas rather than leaving overly broad access open longer than necessary.

---

## Troubleshooting

- **MongoDB connection or SRV/parsing errors:** Verify `MONGO_URI` in `server/.env` and confirm special characters in the password (such as `@` -> `%40`) are properly URL-encoded.
- **Connection refused / timeout in MongoDB Atlas:** Confirm your current IP address is allowed in MongoDB Atlas **Network Access** and your cluster is active.
- **Port already in use:** Change `PORT` in `server/.env` (for example, to `5001`) or stop the conflicting process before restarting the server.
- **Frontend cannot reach backend:** Ensure both the Express server and Vite client are running and check the API base URL configured in `client/`.
  
### Incident Dashboard
*Main dashboard displaying summary KPI cards, search and status/severity filters, and tracked incidents with linked runbooks.*
<img width="800" height="550" alt="dashboard" src="https://github.com/user-attachments/assets/3e942134-aa3f-4987-8dbe-229988200113" />

### Incident Detail & Runbook Workflow
*Incident detail view with status workflow controls (`Open`, `Investigating`, `Resolved`), root cause prompt, and attached Kubernetes recovery runbook steps.*
<img width="562" height="562" alt="Screenshot 2026-12-17 232910" src="https://github.com/user-attachments/assets/c76aa9fe-6b28-4887-8728-f26ea25e6e93" />

### Activity Timeline & Incident Management
*Continuation of the runbook checklist, timestamped activity timeline, and incident deletion control.*
<img width="400" height="400" alt="incident-detail-bottom" src="https://github.com/user-attachments/assets/72431bba-c6d3-4360-9251-c9568668d489" />

### Log New Incident Modal
*Modal form for logging a new incident with title, service name, severity level, optional runbook attachment, and description.*
<img width="400" height="400" alt="Screenshot 2026-12-17 233010" src="https://github.com/user-attachments/assets/f48aaacf-e36e-470f-b5ea-d807bddc6c2a" />
