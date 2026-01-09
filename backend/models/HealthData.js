const mongoose = require('mongoose');

const healthDataSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  heartRate: {
    type: Number,
    min: 0,
    max: 300
  },
  spO2: {
    type: Number,
    min: 0,
    max: 100
  },
  bodyTemperature: {
    type: Number,
    min: 30,
    max: 45
  },
  humidity: {
    type: Number,
    min: 0,
    max: 100
  },
  cholesterol: {
    type: Number,
    min: 0
  },
  bloodPressure: {
    systolic: {
      type: Number,
      min: 0
    },
    diastolic: {
      type: Number,
      min: 0
    }
  },
  aiAnalysis: {
    conditionStatus: {
      type: String,
      enum: ['normal', 'warning', 'critical'],
      default: 'normal'
    },
    predictedDiseases: [{
      name: String,
      riskLevel: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low'
    },
    analysisDate: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
healthDataSchema.index({ patientId: 1, createdAt: -1 });

module.exports = mongoose.model('HealthData', healthDataSchema);
