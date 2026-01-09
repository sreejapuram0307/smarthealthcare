const express = require('express');
const { authenticate } = require('../middleware/auth');
const HealthData = require('../models/HealthData');
const { analyzeHealthData } = require('../services/aiAnalysis');

const router = express.Router();

// @route   POST /api/ai/analyze
// @desc    Analyze health data using AI
// @access  Private
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const healthDataInput = req.body;
    const patientId = req.user.role === 'patient' ? req.user._id : req.body.patientId;

    if (!patientId && req.user.role !== 'patient') {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    // Get previous health data for trend analysis
    const previousData = await HealthData.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Perform AI analysis
    const analysis = analyzeHealthData(healthDataInput, previousData);

    res.json({
      analysis,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ 
      message: 'AI analysis failed', 
      error: error.message,
      fallback: {
        conditionStatus: 'normal',
        predictedDiseases: [],
        riskLevel: 'low'
      }
    });
  }
});

// @route   GET /api/ai/patient/:patientId/history
// @desc    Get AI analysis history for a patient
// @access  Private
router.get('/patient/:patientId/history', authenticate, async (req, res) => {
  try {
    const { patientId } = req.params;

    // Authorization check
    if (req.user.role === 'patient' && req.user._id.toString() !== patientId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const healthData = await HealthData.find({ patientId })
      .select('aiAnalysis createdAt')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ analysisHistory: healthData });
  } catch (error) {
    console.error('Get analysis history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
