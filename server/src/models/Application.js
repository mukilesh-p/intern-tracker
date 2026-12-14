const mongoose = require('mongoose');
const { STATUSES } = require('../constants');

const applicationSchema = new mongoose.Schema(
  {
    // Owner of this application. Every query filters by this field.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: '{VALUE} is not a valid status' },
      default: 'Applied',
    },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    jobLink: { type: String, trim: true, default: '' },
    appliedDate: { type: Date, default: Date.now },
    deadline: { type: Date, default: null },
    notes: { type: String, maxlength: [1000, 'Notes must be at most 1000 characters'], default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Speeds up the most common query: "this user's applications, optionally by status".
applicationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
