const mongoose = require('mongoose');

const healthCardSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    cardNumber: {
      type: String,
      unique: true,
      required: true,
    },
    qrCode: {
      type: String, // Base64 or URL of the QR code image
    },
    qrToken: {
      type: String, // Secure token embedded in QR URL
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HealthCard', healthCardSchema);
