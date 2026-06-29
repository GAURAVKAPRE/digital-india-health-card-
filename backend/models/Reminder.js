const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    prescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prescription',
    },
    type: {
      type: String,
      enum: ['medication', 'appointment'],
      required: true,
    },
    title: String,
    message: String,
    scheduledTime: String, // cron-compatible time "HH:MM"
    daysOfWeek: [Number], // 0-6 (Sun-Sat), empty = every day
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSent: Date,
    email: String, // Patient email for reminder
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
