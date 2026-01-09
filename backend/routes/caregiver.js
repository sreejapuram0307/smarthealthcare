const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const HealthData = require('../models/HealthData');
const MedicalReport = require('../models/MedicalReport');
const Appointment = require('../models/Appointment');

const router = express.Router();

// Ensure uploads directory exists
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
  limits: { fileSize: 10 * 1024 * 1024 },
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

// All routes require authentication and caregiver role
router.use(authenticate);
router.use(authorize('caregiver'));

// @route   POST /api/caregiver/link-patient
// @desc    Link patient using Patient ID
// @access  Private (Caregiver)
router.post('/link-patient', [
  body('patientId').notEmpty().withMessage('Patient ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { patientId } = req.body;

    // Find patient by uniqueId
    const patient = await User.findOne({ uniqueId: patientId, role: 'patient' });
    
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found with this ID' });
    }

    // Link patient to caregiver
    await User.findByIdAndUpdate(req.user._id, {
      linkedPatientId: patient._id
    });

    res.json({
      message: 'Patient linked successfully',
      patient: {
        id: patient._id,
        name: patient.name,
        uniqueId: patient.uniqueId,
        email: patient.email
      }
    });
  } catch (error) {
    console.error('Link patient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/caregiver/patient
// @desc    Get linked patient details
// @access  Private (Caregiver)
router.get('/patient', async (req, res) => {
  try {
    const caregiver = await User.findById(req.user._id);
    
    if (!caregiver.linkedPatientId) {
      return res.status(404).json({ message: 'No patient linked. Please link a patient first.' });
    }

    const patient = await User.findById(caregiver.linkedPatientId).select('-password');

    res.json({ patient });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/caregiver/patient/health-data
// @desc    Get linked patient health data history
// @access  Private (Caregiver)
router.get('/patient/health-data', async (req, res) => {
  try {
    const caregiver = await User.findById(req.user._id);
    
    if (!caregiver.linkedPatientId) {
      return res.status(404).json({ message: 'No patient linked' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const healthData = await HealthData.find({ patientId: caregiver.linkedPatientId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await HealthData.countDocuments({ patientId: caregiver.linkedPatientId });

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

// @route   POST /api/caregiver/upload-report
// @desc    Upload medical report for linked patient
// @access  Private (Caregiver)
router.post('/upload-report', upload.single('report'), async (req, res) => {
  try {
    const caregiver = await User.findById(req.user._id);
    
    if (!caregiver.linkedPatientId) {
      return res.status(404).json({ message: 'No patient linked' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const report = new MedicalReport({
      patientId: caregiver.linkedPatientId,
      uploadedBy: req.user._id,
      uploadedByRole: 'caregiver',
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

// @route   GET /api/caregiver/reports
// @desc    Get linked patient medical reports
// @access  Private (Caregiver)
router.get('/reports', async (req, res) => {
  try {
    const caregiver = await User.findById(req.user._id);
    
    if (!caregiver.linkedPatientId) {
      return res.status(404).json({ message: 'No patient linked' });
    }

    const reports = await MedicalReport.find({ patientId: caregiver.linkedPatientId })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email role');

    res.json({ reports });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/caregiver/appointments
// @desc    Get linked patient appointments
// @access  Private (Caregiver)
router.get('/appointments', async (req, res) => {
  try {
    const caregiver = await User.findById(req.user._id);
    
    if (!caregiver.linkedPatientId) {
      return res.status(404).json({ message: 'No patient linked' });
    }

    const appointments = await Appointment.find({ patientId: caregiver.linkedPatientId })
      .populate('doctorId', 'name email specialization')
      .sort({ appointmentDate: -1 });

    res.json({ appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
