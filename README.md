# 🏥 Digital India E-Health Card Portal

A full-stack MERN application for securely managing and accessing digital health records.

## 🚀 Quick Start

### 1. Configure Environment Variables

**Backend** — edit `backend/.env`:
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/ehealthcard
JWT_SECRET=your_strong_secret_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_api_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:5173
```

**Frontend** — edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### 3. Run Development Servers

**Backend** (Terminal 1):
```bash
cd backend
npm run dev
```

**Frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

Frontend → http://localhost:5173  
Backend API → http://localhost:5000

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcryptjs |
| File Storage | Cloudinary |
| AI | Google Gemini API |
| QR Code | qrcode |
| Scheduler | node-cron |
| Email | Nodemailer |

---

## 🔑 External Services Setup

### MongoDB Atlas
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get connection string → paste into `MONGO_URI`

### Cloudinary
1. Go to [cloudinary.com](https://cloudinary.com)
2. Create a free account
3. Copy Cloud Name, API Key, API Secret → paste into `.env`

### Google Gemini API
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Create API Key
3. Paste into `GEMINI_API_KEY`

### Gmail (Nodemailer)
1. Enable 2FA on your Gmail account
2. Generate an App Password: Google Account → Security → App Passwords
3. Use your Gmail and the app password in `.env`

---

## 👥 User Roles

### Patient Features
- Register & Login
- Create/manage profile (age, gender, blood group, emergency contact, address)
- Generate Digital E-Health Card with unique EHC-YYYY-XXXXXX number
- View QR code (links to emergency page)
- Upload medical reports (PDF/images) with AI analysis
- View medical history, prescriptions, appointments
- AI symptom checker (Google Gemini)
- Medication reminders via email

### Doctor Features
- Register & Login
- Search patient by Health Card ID
- View full patient profile and history
- Add diagnoses and medical records
- Prescribe medications
- Schedule follow-up appointments
- Update appointment status

### Emergency Access (Public)
- Scan QR code → see blood group, allergies, emergency contact
- No login required for critical emergency info
- Full records only accessible to authenticated doctors

---

## 📁 Project Structure

```
e.card/
├── backend/
│   ├── config/          # DB & Cloudinary setup
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, error handling, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   ├── services/        # Email, AI, Reminders
│   ├── utils/           # Token, card number generators
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── components/  # Reusable UI components
        ├── context/     # Auth context
        ├── hooks/       # Custom hooks
        ├── layouts/     # Patient & Doctor layouts
        ├── pages/       # All page components
        └── services/    # API client
```

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/patient` | Register patient |
| POST | `/api/auth/register/doctor` | Register doctor |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Patient (Protected - Patient Role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients/dashboard` | Dashboard stats |
| GET/PUT | `/api/patients/profile` | Get/update profile |
| GET | `/api/patients/health-card` | Get E-Health card |
| GET | `/api/patients/records` | Medical records |
| GET | `/api/patients/reports` | Uploaded reports |
| GET | `/api/patients/prescriptions` | Prescriptions |
| GET | `/api/patients/appointments` | Appointments |

### Doctor (Protected - Doctor Role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors/dashboard` | Dashboard stats |
| GET | `/api/doctors/search-patient` | Search by card number |
| GET | `/api/doctors/patient/:id` | Full patient data |
| POST | `/api/doctors/records` | Add medical record |
| POST | `/api/doctors/prescriptions` | Add prescription |
| POST | `/api/doctors/appointments` | Schedule appointment |
| PUT | `/api/doctors/appointments/:id` | Update status |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reports/upload` | Upload report |
| POST | `/api/reports/:id/analyze` | AI analysis |
| DELETE | `/api/reports/:id` | Delete report |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/predict` | Symptom analysis |

### Emergency (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/emergency/:qrToken` | Emergency info |
