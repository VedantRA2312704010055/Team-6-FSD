# PharmaCare

PharmaCare is a full-stack MERN web application for medicine management, reminders, prescription storage, and member management.

It includes:
- OTP-based user registration with email verification
- JWT authentication and protected routes
- Medicine scheduling, tracking, and dashboard stats
- Prescription upload/view/download/delete
- Expiry email alert scheduler
- Team/member management with profile image upload

## Tech Stack

- Frontend: React 18, React Router v6, Axios, Recharts
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs
- Database: MongoDB
- File upload: Multer
- Validation: express-validator
- Email: Nodemailer

## Project Structure

```text
pharmacare/
├─ README.md
├─ pharmacare-backend/
│  ├─ server.js
│  ├─ routes/
│  ├─ models/
│  ├─ middleware/
│  ├─ services/
│  ├─ utils/
│  └─ uploads/
└─ pharmacare-frontend/
   ├─ src/
   │  ├─ pages/
   │  ├─ components/
   │  ├─ context/
   │  └─ services/
   └─ public/
```

## Features

### Authentication
- Register with OTP email verification
- Login with email/password
- Get current profile
- Update profile
- Update password
- Update notification preferences

### Medicines
- Add, edit, delete medicines
- Set dosage slot and specific reminder time
- Track medicine as taken (daily)
- Dashboard summary stats

### Prescriptions
- Upload prescription files (PDF/JPG/PNG)
- List and view metadata
- View files inline in browser
- Download files
- Delete file + metadata

### Members
- Add member with profile image
- View all members
- View member details

### Alerts and Reminders
- Frontend in-app reminder alarm at scheduled medicine time
- Browser notifications for due medicines
- Backend expiry notifier sends emails from 3 days before expiry until expiry date

## API Overview

Base URL (local):
- http://localhost:5000/api

### Health
- GET /api/health

### Auth
- POST /api/auth/register
- POST /api/auth/verify-email
- POST /api/auth/resend-otp
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile
- PUT /api/auth/password
- PUT /api/auth/notifications

### Medicines
- GET /api/medicines
- GET /api/medicines/stats/summary
- GET /api/medicines/:id
- POST /api/medicines
- PUT /api/medicines/:id
- DELETE /api/medicines/:id
- POST /api/medicines/:id/taken

### Prescriptions
- GET /api/prescriptions
- GET /api/prescriptions/:id
- POST /api/prescriptions
- GET /api/prescriptions/:id/view
- GET /api/prescriptions/:id/download
- DELETE /api/prescriptions/:id

### Members
- GET /api/members
- GET /api/members/:id
- POST /api/members

## Frontend Routes

Public routes:
- /
- /login
- /register

Protected routes:
- /dashboard
- /members
- /members/add
- /members/:id
- /medicines
- /medicines/add
- /medicines/edit/:id
- /prescriptions
- /profile

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm

### 1) Install Dependencies

Backend:
```bash
cd pharmacare-backend
npm install
```

Frontend:
```bash
cd ../pharmacare-frontend
npm install
```

### 2) Configure Environment Variables

Backend file:
- pharmacare-backend/.env

You can copy from:
- pharmacare-backend/.env.example

Required backend variables:
- PORT=5000
- NODE_ENV=development
- MONGO_URI=mongodb://localhost:27017/pharmacare
- JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
- JWT_EXPIRE=7d
- MAX_FILE_SIZE=5242880
- UPLOAD_PATH=./uploads
- CLIENT_URL=http://localhost:3000
- SMTP_HOST=smtp.gmail.com
- SMTP_PORT=587
- SMTP_SECURE=false
- SMTP_USER=your_smtp_user
- SMTP_PASS=your_smtp_password_or_app_password
- SMTP_FROM=PharmaCare <no-reply@pharmacare.local>
- EXPIRY_ALERT_DAYS_BEFORE=3
- EXPIRY_CHECK_INTERVAL_MS=3600000

Frontend file:
- pharmacare-frontend/.env

You can copy from:
- pharmacare-frontend/.env.example

Required frontend variable:
- REACT_APP_API_URL=http://localhost:5000/api

### 3) Run the App

Start backend:
```bash
cd pharmacare-backend
npm run dev
```

Start frontend:
```bash
cd ../pharmacare-frontend
npm start
```

Default URLs:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Registration and OTP Behavior

Production behavior:
- Email SMTP must be configured.
- OTP is sent to email.

Development behavior:
- If SMTP is not configured, registration does not fail.
- Backend returns a development OTP in the API response.
- Register page displays that OTP so account verification can still complete locally.

## Security Notes

- Passwords are hashed with bcryptjs (salt rounds 12).
- JWT auth protects private APIs and pages.
- Data is scoped by logged-in user.
- Uploads are validated by file type and size.

## Scripts

Backend (pharmacare-backend/package.json):
- npm run dev
- npm start

Frontend (pharmacare-frontend/package.json):
- npm start
- npm run build

## Troubleshooting

- Registration fails before OTP stage:
  - Check backend is running and frontend points to correct REACT_APP_API_URL.
  - If in production mode, configure SMTP env vars.
- CORS issues:
  - Ensure CLIENT_URL matches frontend URL.
- Mongo connection errors:
  - Verify MONGO_URI and MongoDB service status.

## License

Academic project for software engineering coursework.
