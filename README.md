# Smart Healthcare System

A comprehensive full-stack MERN application with AI-powered health analysis for patients, caregivers, and doctors.

## Features

### Authentication
- Role-based authentication (Patient, Caregiver, Doctor)
- JWT token-based security
- Secure login/signup for each role

### Patient Module
- Patient dashboard with profile management
- Unique Patient ID generation
- Health data input (Heart Rate, SpO2, Temperature, BP, Cholesterol, Humidity)
- Medical report upload (PDF/Images)
- Emergency alert system
- AI health analysis with predictions

### Caregiver Module
- Link patients using Patient ID
- View linked patient health data history
- Upload medical reports for patients
- View patient appointments
- Receive emergency alerts via email

### Doctor Module
- View assigned patients
- Access patient medical history and reports
- Create and manage appointment time slots
- Update treatment notes
- Manage availability schedule

### AI Health Analysis
- Real-time health condition analysis (Normal/Warning/Critical)
- Disease prediction based on vitals
- Risk level assessment
- Automatic email alerts for critical conditions

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Nodemailer (Email alerts)
- Multer (File uploads)

### Frontend
- React
- React Router
- Axios
- React Toastify
- Vite

### AI
- Rule-based health analysis (can be replaced with ML model)

## Setup Instructions

### Prerequisites
- Node.js (>=16.0.0)
- MongoDB (local or cloud)
- Gmail account (for email alerts)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
MONGO_URI=mongodb://localhost:27017/smarthealthcare
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

5. Create uploads directory:
```bash
mkdir -p uploads/medical-reports
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_URL=http://localhost:3000
```

5. Start the development server:
```bash
npm run dev
```

## Deployment

### Backend Deployment (Render/Railway)

1. Set environment variables in your hosting platform
2. Ensure `package.json` has correct start script: `"start": "node server.js"`
3. Set Node version in `package.json` engines field
4. Deploy and verify health check: `GET /health`

### Frontend Deployment (Vercel/Netlify)

1. Set environment variables:
   - `VITE_API_URL` - Your backend API URL
   - `VITE_FRONTEND_URL` - Your frontend URL

2. Build command: `npm run build`
3. Deploy the `dist` folder

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Patient
- `GET /api/patient/profile` - Get profile
- `PUT /api/patient/profile` - Update profile
- `POST /api/patient/health-data` - Add health data
- `GET /api/patient/health-data` - Get health history
- `POST /api/patient/upload-report` - Upload report
- `GET /api/patient/reports` - Get reports
- `POST /api/patient/emergency` - Trigger emergency

### Caregiver
- `POST /api/caregiver/link-patient` - Link patient
- `GET /api/caregiver/patient` - Get linked patient
- `GET /api/caregiver/patient/health-data` - Get patient health data
- `POST /api/caregiver/upload-report` - Upload report
- `GET /api/caregiver/appointments` - Get appointments

### Doctor
- `GET /api/doctor/patients` - Get patients
- `GET /api/doctor/patient/:id` - Get patient details
- `POST /api/doctor/availability` - Update availability
- `GET /api/doctor/availability` - Get availability
- `POST /api/doctor/appointments` - Create appointment
- `GET /api/doctor/appointments` - Get appointments
- `PUT /api/doctor/appointments/:id` - Update appointment

### AI
- `POST /api/ai/analyze` - Analyze health data
- `GET /api/ai/patient/:id/history` - Get analysis history

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation
- Rate limiting on auth routes
- Secure file uploads
- CORS configuration

## Error Handling

- Comprehensive error handling middleware
- Graceful degradation (AI/Email failures don't crash app)
- User-friendly error messages
- Detailed logging for debugging

## Environment Variables

Never commit `.env` files. Use `.env.example` as a template.

## License

ISC

## Support

For issues or questions, please check the logs and ensure all environment variables are properly configured.
