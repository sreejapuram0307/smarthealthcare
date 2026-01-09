const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const HealthData = require('../models/HealthData');
const MedicalReport = require('../models/MedicalReport');
const Appointment = require('../models/Appointment');

const router = express.Router();

// All routes require authentication and doctor role
router.use(authenticate);
router.use(authorize('doctor'));

// @route   GET /api/doctor/patients
// @desc    Get list of patients assigned to doctor
// @access  Private (Doctor)
router.get('/patients', async (req, res) => {
  try {
    // In a real system, you'd have a doctor-patient assignment model
    // For now, we'll return all patients (you can filter by appointments)
    const appointments = await Appointment.find({ doctorId: req.user._id })
      .populate('patientId', 'name email uniqueId dateOfBirth gender phone')
      .distinct('patientId');

    const patients = await User.find({
      _id: { $in: appointments },
      role: 'patient'
    }).select('-password');

    res.json({ patients });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/doctor/patient/:patientId
// @desc    Get patient details and medical history
// @access  Private (Doctor)
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await User.findById(patientId).select('-password');
    
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get health data history
    const healthData = await HealthData.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(20);

    // Get medical reports
    const reports = await MedicalReport.find({ patientId })
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email role');

    // Get appointments
    const appointments = await Appointment.find({ patientId, doctorId: req.user._id })
      .sort({ appointmentDate: -1 });

    res.json({
      patient,
      healthData,
      reports,
      appointments
    });
  } catch (error) {
    console.error('Get patient details error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/doctor/availability
// @desc    Update doctor availability
// @access  Private (Doctor)
router.post('/availability', [
  body('availability').isArray().withMessage('Availability must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { availability } = req.body;

    const doctor = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { availability } },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Availability updated successfully',
      doctor
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/doctor/availability
// @desc    Get doctor availability
// @access  Private (Doctor)
router.get('/availability', async (req, res) => {
  try {
    const doctor = await User.findById(req.user._id).select('availability');
    res.json({ availability: doctor.availability || [] });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/doctor/appointments
// @desc    Create appointment time slot
// @access  Private (Doctor)
router.post('/appointments', [
  body('appointmentDate').isISO8601().withMessage('Valid appointment date is required'),
  body('appointmentTime').notEmpty().withMessage('Appointment time is required'),
  body('patientId').notEmpty().withMessage('Patient ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { appointmentDate, appointmentTime, patientId, reason } = req.body;

    // Check if patient exists
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Check for conflicting appointments
    const conflictingAppointment = await Appointment.findOne({
      doctorId: req.user._id,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      status: { $ne: 'cancelled' }
    });

    if (conflictingAppointment) {
      return res.status(400).json({ message: 'Time slot already booked' });
    }

    const appointment = new Appointment({
      patientId,
      doctorId: req.user._id,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      reason: reason || ''
    });

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email uniqueId')
      .populate('doctorId', 'name email specialization');

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment: populatedAppointment
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/doctor/appointments
// @desc    Get all appointments for doctor
// @access  Private (Doctor)
router.get('/appointments', async (req, res) => {
  try {
    const { status, date } = req.query;
    
    const query = { doctorId: req.user._id };
    if (status) query.status = status;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: startDate, $lte: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email uniqueId phone')
      .sort({ appointmentDate: -1 });

    res.json({ appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/doctor/appointments/:appointmentId
// @desc    Update appointment (status, treatment notes)
// @access  Private (Doctor)
router.put('/appointments/:appointmentId', [
  body('status').optional().isIn(['scheduled', 'completed', 'cancelled']),
  body('treatmentNotes').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { appointmentId } = req.params;
    const { status, treatmentNotes } = req.body;

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      doctorId: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (status) appointment.status = status;
    if (treatmentNotes) appointment.treatmentNotes = treatmentNotes;

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email uniqueId')
      .populate('doctorId', 'name email specialization');

    res.json({
      message: 'Appointment updated successfully',
      appointment: populatedAppointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
