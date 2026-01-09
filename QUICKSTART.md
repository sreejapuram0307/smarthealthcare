# Quick Start Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Gmail account (for email alerts)

## Step 1: Clone and Setup

```bash
# Navigate to project directory
cd smarthealthsystem
```

## Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from env.example)
# Windows:
copy env.example .env
# Linux/Mac:
cp env.example .env

# Edit .env file with your configuration:
# - MONGO_URI: Your MongoDB connection string
# - JWT_SECRET: A random secret key (at least 32 characters)
# - EMAIL_USER: Your Gmail address
# - EMAIL_PASS: Your Gmail App Password (not regular password!)

# Create uploads directory
mkdir -p uploads/medical-reports

# Start the server
npm run dev
```

The backend should now be running on `http://localhost:5000`

## Step 3: Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
# Windows:
copy .env.example .env
# Linux/Mac:
cp .env.example .env

# Edit .env file:
# VITE_API_URL=http://localhost:5000/api
# VITE_FRONTEND_URL=http://localhost:3000

# Start the development server
npm run dev
```

The frontend should now be running on `http://localhost:3000`

## Step 4: Test the Application

1. Open `http://localhost:3000` in your browser
2. Register as a Patient:
   - Click "Patient" tab
   - Click "Sign Up"
   - Fill in the form and register
   - You'll be redirected to Patient Dashboard
   - Note your Patient ID (e.g., PAT000001)

3. Register as a Caregiver:
   - Open a new incognito/private window
   - Register as Caregiver
   - Use the Patient ID from step 2 to link the patient

4. Register as a Doctor:
   - Open another incognito/private window
   - Register as Doctor
   - You can create appointments and view patients

## Gmail App Password Setup

To enable email alerts, you need to create a Gmail App Password:

1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Go to App Passwords
4. Create a new app password for "Mail"
5. Use this password (not your regular Gmail password) in EMAIL_PASS

## Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify MONGO_URI in .env is correct
- Check if port 5000 is available

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check VITE_API_URL in frontend/.env
- Check CORS settings in backend

### Email not sending
- Verify EMAIL_USER and EMAIL_PASS are correct
- Ensure you're using App Password, not regular password
- Check Gmail security settings

### File upload fails
- Ensure uploads/medical-reports directory exists
- Check file size (max 10MB)
- Verify file type (PDF, JPG, PNG only)

## Next Steps

- Read the full README.md for detailed documentation
- Check DEPLOYMENT.md for production deployment
- Customize AI analysis rules in backend/services/aiAnalysis.js
- Add more features as needed!
