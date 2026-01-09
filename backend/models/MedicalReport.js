const mongoose = require('mongoose');

const medicalReportSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadedByRole: {
    type: String,
    enum: ['patient', 'caregiver', 'doctor'],
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number
  },
  description: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
medicalReportSchema.index({ patientId: 1, createdAt: -1 });

module.exports = mongoose.model('MedicalReport', medicalReportSchema);
