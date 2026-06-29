const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: String,
    fileUrl: {
      type: String,
      required: true,
    },
    filePublicId: String,
    fileType: {
      type: String,
      enum: ['image', 'pdf'],
    },
    reportType: {
      type: String,
      enum: ['Lab Report', 'Radiology', 'Prescription', 'Discharge Summary', 'Other'],
      default: 'Other',
    },
    aiSummary: String, // AI-generated analysis
    reportDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
