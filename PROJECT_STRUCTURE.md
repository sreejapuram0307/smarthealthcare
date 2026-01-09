# Project Structure

```
smarthealthsystem/
├── backend/                    # Backend API
│   ├── models/                 # MongoDB models
│   │   ├── User.js            # User model (Patient, Caregiver, Doctor)
│   │   ├── HealthData.js      # Health data model
│   │   ├── MedicalReport.js   # Medical report model
│   │   └── Appointment.js     # Appointment model
│   ├── routes/                 # API routes
│   │   ├── auth.js            # Authentication routes
│   │   ├── patient.js         # Patient routes
│   │   ├── caregiver.js       # Caregiver routes
│   │   ├── doctor.js          # Doctor routes
│   │   └── ai.js              # AI analysis routes
│   ├── middleware/             # Express middleware
│   │   └── auth.js            # JWT authentication & authorization
│   ├── services/               # Business logic services
│   │   └── aiAnalysis.js      # AI health analysis service
│   ├── utils/                  # Utility functions
│   │   └── emailService.js    # Email alert service
│   ├── uploads/                # Uploaded files (created at runtime)
│   │   └── medical-reports/
│   ├── server.js              # Express server entry point
│   ├── package.json            # Backend dependencies
│   ├── env.example            # Environment variables template
│   └── README.md              # Backend documentation
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── pages/             # Page components
│   │   │   ├── LandingPage.jsx
│   │   │   ├── PatientDashboard.jsx
│   │   │   ├── CaregiverDashboard.jsx
│   │   │   └── DoctorDashboard.jsx
│   │   ├── components/        # Reusable components
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/           # React context
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx            # Main app component
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # Global styles
│   ├── index.html             # HTML template
│   ├── vite.config.js         # Vite configuration
│   ├── package.json           # Frontend dependencies
│   └── .env.example           # Environment variables template
│
├── README.md                   # Main project documentation
├── QUICKSTART.md              # Quick start guide
├── DEPLOYMENT.md              # Deployment instructions
└── .gitignore                 # Git ignore rules
```

## Key Features by Module

### Authentication Module
- JWT-based authentication
- Role-based access control (Patient, Caregiver, Doctor)
- Secure password hashing with bcrypt
- Rate limiting on auth routes

### Patient Module
- Profile management
- Unique Patient ID generation
- Health data input and storage
- Medical report uploads
- Emergency alert system
- AI health analysis display

### Caregiver Module
- Patient linking via Patient ID
- View patient health data history
- Upload medical reports for patients
- View patient appointments
- Receive emergency alerts

### Doctor Module
- View assigned patients
- Access patient medical history
- Create and manage appointments
- Update treatment notes
- Manage availability schedule

### AI Analysis Module
- Real-time health condition analysis
- Disease prediction based on vitals
- Risk level assessment
- Automatic email alerts for critical conditions

### Email Service
- Emergency alerts to caregivers and doctors
- Critical health condition alerts
- HTML email templates
- Error handling and logging

## Database Schema

### User Collection
- name, email, password, role
- uniqueId (auto-generated)
- Role-specific fields (dateOfBirth, specialization, etc.)
- linkedPatientId (for caregivers)

### HealthData Collection
- patientId (reference)
- Health metrics (heartRate, spO2, temperature, etc.)
- aiAnalysis (conditionStatus, predictedDiseases, riskLevel)
- Timestamps

### MedicalReport Collection
- patientId, uploadedBy (references)
- File information (name, path, type, size)
- Description and timestamps

### Appointment Collection
- patientId, doctorId (references)
- appointmentDate, appointmentTime
- status, reason, treatmentNotes
- Timestamps

## API Structure

All API routes are prefixed with `/api`

### Public Routes
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /health` - Health check

### Protected Routes (require authentication)
- Patient: `/api/patient/*`
- Caregiver: `/api/caregiver/*`
- Doctor: `/api/doctor/*`
- AI: `/api/ai/*`

## Security Features

- JWT token authentication
- Password hashing
- Role-based authorization
- Input validation
- Rate limiting
- CORS configuration
- Secure file uploads

## Error Handling

- Comprehensive error middleware
- Graceful degradation (AI/Email failures don't crash app)
- User-friendly error messages
- Detailed logging for debugging
