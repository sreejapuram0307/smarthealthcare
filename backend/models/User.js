const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['patient', 'caregiver', 'doctor'],
    required: true
  },
  uniqueId: {
    type: String,
    unique: true,
    sparse: true
  },
  // Patient specific fields
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  phone: {
    type: String
  },
  address: {
    type: String
  },
  // Caregiver specific fields
  linkedPatientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Doctor specific fields
  specialization: {
    type: String
  },
  licenseNumber: {
    type: String
  },
  availability: {
    type: [{
      day: String,
      startTime: String,
      endTime: String
    }],
    default: []
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Generate unique ID for patients
userSchema.pre('save', async function(next) {
  if (this.role === 'patient' && !this.uniqueId) {
    const count = await mongoose.model('User').countDocuments({ role: 'patient' });
    this.uniqueId = `PAT${String(count + 1).padStart(6, '0')}`;
  }
  if (this.role === 'caregiver' && !this.uniqueId) {
    const count = await mongoose.model('User').countDocuments({ role: 'caregiver' });
    this.uniqueId = `CAR${String(count + 1).padStart(6, '0')}`;
  }
  if (this.role === 'doctor' && !this.uniqueId) {
    const count = await mongoose.model('User').countDocuments({ role: 'doctor' });
    this.uniqueId = `DOC${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
