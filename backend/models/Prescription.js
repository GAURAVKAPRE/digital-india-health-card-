const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: String,
  frequency: String, // e.g., "twice daily"
  duration: String, // e.g., "7 days"
  instructions: String,
  reminderTimes: [String], // e.g., ["08:00", "20:00"]
});

const prescriptionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    medicines: [medicineSchema],
    notes: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    validUntil: Date,
    fileUrl: String, // Uploaded prescription image/PDF
    filePublicId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);
