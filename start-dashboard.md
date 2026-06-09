# Chirag Auto Adviser - Startup Guide

This guide details how to launch and run the Chirag Auto Adviser dashboard (both Frontend and Backend).

---

## 1. Quick Start (Windows Batch Files)

We have created two double-clickable batch files in the root folder of this project:

* **[start-frontend.bat](file:///c:/Users/user/Downloads/Chirag%20auto%20adviser/start-frontend.bat)**: Launches the Next.js Frontend Dev server at `http://localhost:3000`.
* **[start-backend.bat](file:///c:/Users/user/Downloads/Chirag%20auto%20adviser/start-backend.bat)**: Launches the NestJS Backend Dev server at `http://localhost:3001` (with database pool and startup self-healing schema migrations).

Simply double-click both files to run the complete dashboard.

---

## 2. Command Line Startup (pnpm / npm)

If you prefer starting from a terminal, run the following commands from the root directory of the workspace (`c:\Users\user\Downloads\Chirag auto adviser`):

### Run Both Concurrently (Recommended)
This runs both the frontend and backend simultaneously in one terminal window:
```bash
pnpm dev
# or
npm run dev
```

### Run Separately
Open two terminal windows:

* **Terminal 1 (Frontend)**:
  ```bash
  pnpm dev:frontend
  # or
  npm run dev:frontend
  ```

* **Terminal 2 (Backend)**:
  ```bash
  pnpm dev:backend
  # or
  npm run dev:backend
  ```

---

## 3. Post-Launch Links

* **Frontend Web App**: `http://localhost:3000/`
* **Backend API server**: `http://localhost:3001/`

### Default Login Credentials (Admin)
* **Email**: `admin@test.com`
* **Password**: `Secure@123`
