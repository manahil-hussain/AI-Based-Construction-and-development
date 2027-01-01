const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
    required: true
  }
}, { timestamps: true });

const sessionSchema = new mongoose.Schema({
  tokenHash: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0
  }
}, { timestamps: true });

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  }
});

const adminRecordSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  notes: { type: String, trim: true, maxlength: 2000, default: '' }
}, { timestamps: true });

const reportSchema = new mongoose.Schema({
  visitorId: { type: String, required: true, index: true },
  type: { type: String, required: true, default: 'USER_SELECTION' },
  budget: { type: mongoose.Schema.Types.Mixed, default: null },
  selections: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  projectType: { type: String, trim: true, maxlength: 100, default: '' },
  message: { type: String, trim: true, maxlength: 3000, default: '' }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Session: mongoose.models.Session || mongoose.model('Session', sessionSchema),
  Activity: mongoose.models.Activity || mongoose.model('Activity', activitySchema),
  AdminRecord: mongoose.models.AdminRecord || mongoose.model('AdminRecord', adminRecordSchema),
  Report: mongoose.models.Report || mongoose.model('Report', reportSchema),
  Contact: mongoose.models.Contact || mongoose.model('Contact', contactSchema)
};
