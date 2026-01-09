# Smart Healthcare System - Backend API

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
   - MongoDB connection string
   - JWT secret
   - Email credentials (Gmail app password)
   - Frontend/Backend URLs

4. Create uploads directory:
```bash
mkdir -p uploads/medical-reports
```

5. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Patient Routes
- `GET /api/patient/profile` - Get patient profile
- `PUT /api/patient/profile` - Update patient profile
- `POST /api/patient/health-data` - Add health data
- `GET /api/patient/health-data` - Get health data history
- `POST /api/patient/upload-report` - Upload medical report
- `GET /api/patient/reports` - Get medical reports
- `POST /api/patient/emergency` - Trigger emergency alert

### Caregiver Routes
- `POST /api/caregiver/link-patient` - Link patient by ID
- `GET /api/caregiver/patient` - Get linked patient
- `GET /api/caregiver/patient/health-data` - Get patient health data
- `POST /api/caregiver/upload-report` - Upload report for patient
- `GET /api/caregiver/appointments` - Get patient appointments

### Doctor Routes
- `GET /api/doctor/patients` - Get assigned patients
- `GET /api/doctor/patient/:patientId` - Get patient details
- `POST /api/doctor/availability` - Update availability
- `GET /api/doctor/availability` - Get availability
- `POST /api/doctor/appointments` - Create appointment
- `GET /api/doctor/appointments` - Get appointments
- `PUT /api/doctor/appointments/:id` - Update appointment

### AI Routes
- `POST /api/ai/analyze` - Analyze health data
- `GET /api/ai/patient/:patientId/history` - Get analysis history

## Health Check
- `GET /health` - Server health check
