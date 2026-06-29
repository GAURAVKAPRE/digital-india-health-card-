const asyncHandler = require('express-async-handler');
const { predictDiseases } = require('../services/geminiService');

/**
 * @desc    Predict diseases from symptoms using Gemini AI
 * @route   POST /api/ai/predict
 * @access  Private (Patient)
 */
const predictDisease = asyncHandler(async (req, res) => {
  const { symptoms } = req.body;

  if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
    res.status(400);
    throw new Error('Please provide at least one symptom');
  }

  const prediction = await predictDiseases(symptoms);

  res.json({
    success: true,
    data: {
      ...prediction,
      disclaimer:
        '⚠️ IMPORTANT: This AI-based prediction is for informational purposes only and is NOT a substitute for professional medical diagnosis. Please consult a qualified healthcare provider.',
    },
  });
});

module.exports = { predictDisease };
