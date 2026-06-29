const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    diseases: [String],
    allergies: [String],
    chronicConditions: [String],
    diagnosis: {
      type: String,
    },
    treatment: {
      type: String,
    },
    doctorNotes: {
      type: String,
    },
    visitDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: Date,
    symptoms: [String],
    vitalSigns: {
      bloodPressure: String,
      heartRate: String,
      temperature: String,
      weight: String,
      height: String,
      oxygenSaturation: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
