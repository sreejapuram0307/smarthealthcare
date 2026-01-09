const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const HealthData = require('../models/HealthData');
const MedicalReport = require('../models/MedicalReport');
const { analyzeHealthData } = require('../services/aiAnalysis');
const { sendEmergencyAlert, sendCriticalHealthAlert } = require('../utils/emailService');

const router = express.Router();

// Ensure uploads directory exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, '../uploads/medical-reports');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

// All routes require authentication and patient role
router.use(authenticate);
router.use(authorize('patient'));

// @route   GET /api/patient/profile
// @desc    Get patient profile
// @access  Private (Patient)
router.get('/profile', async (req, res) => {
  try {
    const patient = await User.findById(req.user._id).select('-password');
    res.json({ patient });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/patient/profile
// @desc    Update patient profile
// @access  Private (Patient)
router.put('/profile', [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().trim(),
  body('address').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, dateOfBirth, gender, phone, address } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;
    if (gender) updateData.gender = gender;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;

    const patient = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated successfully', patient });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/patient/health-data
// @desc    Add/update health data
// @access  Private (Patient)
router.post('/health-data', [
  body('heartRate').optional().isNumeric(),
  body('spO2').optional().isNumeric(),
  body('bodyTemperature').optional().isNumeric(),
  body('humidity').optional().isNumeric(),
  body('cholesterol').optional().isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const healthDataInput = req.body;

    // Get previous health data for trend analysis
    const previousData = await HealthData.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Perform AI analysis
    const aiAnalysis = analyzeHealthData(healthDataInput, previousData);

    // Create health data record
    const healthData = new HealthData({
      patientId: req.user._id,
      ...healthDataInput,
      aiAnalysis: {
        ...aiAnalysis,
        analysisDate: new Date()
      }
    });

    await healthData.save();

    // If critical condition, send alerts
    if (aiAnalysis.conditionStatus === 'critical' || aiAnalysis.riskLevel === 'high') {
      try {
        // Find linked caregiver
        const caregiver = await User.findOne({ linkedPatientId: req.user._id, role: 'caregiver' });
        
        // Find assigned doctor (you may need to implement doctor-patient assignment)
        const doctor = await User.findOne({ role: 'doctor' }); // Simplified - in production, use proper assignment

        await sendCriticalHealthAlert(req.user, caregiver, doctor, healthDataInput, aiAnalysis);
      } catch (emailError) {
        console.error('Failed to send critical health alert:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.status(201).json({
      message: 'Health data updated successfully',
      healthData,
      aiAnalysis
    });
  } catch (error) {
    console.error('Add health data error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/patient/health-data
// @desc    Get patient health data history
// @access  Private (Patient)
router.get('/health-data', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const healthData = await HealthData.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await HealthData.countDocuments({ patientId: req.user._id });

    res.json({
      healthData,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get health data error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/patient/upload-report
// @desc    Upload medical report
// @access  Private (Patient)
router.post('/upload-report', upload.single('report'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const report = new MedicalReport({
      patientId: req.user._id,
      uploadedBy: req.user._id,
      uploadedByRole: 'patient',
      fileName: req.file.originalname,
      filePath: req.file.path.replace(/\\/g, '/'), // Normalize path separators
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      description: req.body.description || ''
    });

    await report.save();

    res.status(201).json({
      message: 'Medical report uploaded successfully',
      report
    });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/patient/reports
// @desc    Get patient medical reports
// @access  Private (Patient)
router.get('/reports', async (req, res) => {
  try {
    const reports = await MedicalReport.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email');

    res.json({ reports });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/patient/emergency
// @desc    Trigger emergency alert
// @access  Private (Patient)
router.post('/emergency', async (req, res) => {
  try {
    const patient = await User.findById(req.user._id);

    // Find linked caregiver
    const caregiver = await User.findOne({ linkedPatientId: req.user._id, role: 'caregiver' });
    
    // Find assigned doctor (simplified - in production, use proper assignment)
    const doctor = await User.findOne({ role: 'doctor' });

    // Send emergency alerts
    const emailResults = await sendEmergencyAlert(patient, caregiver, doctor);

    res.json({
      message: 'Emergency alert sent successfully',
      alertsSent: emailResults.filter(r => r.success).length,
      emailResults
    });
  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
