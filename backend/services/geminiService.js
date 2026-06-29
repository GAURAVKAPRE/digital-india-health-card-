const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Predict diseases based on symptoms using Gemini AI
 */
const predictDiseases = async (symptoms) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
    You are a medical AI assistant. Based on the following symptoms, provide a structured analysis.
    
    Symptoms: ${symptoms.join(', ')}
    
    Please respond in the following JSON format ONLY (no markdown, no extra text):
    {
      "possibleDiseases": [
        {
          "name": "Disease Name",
          "probability": "High/Medium/Low",
          "description": "Brief description"
        }
      ],
      "riskFactors": ["risk factor 1", "risk factor 2"],
      "recommendations": ["recommendation 1", "recommendation 2"],
      "urgencyLevel": "Emergency/High/Moderate/Low",
      "disclaimer": "AI predictions are not a substitute for professional medical diagnosis."
    }
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid AI response format');

  return JSON.parse(jsonMatch[0]);
};

/**
 * Analyze medical report text using Gemini AI
 */
const analyzeReport = async (reportText, reportTitle) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
    You are a medical AI assistant. Analyze the following medical report and provide health insights.
    
    Report Title: ${reportTitle}
    Report Content: ${reportText.substring(0, 3000)} // limit to 3000 chars
    
    Please respond in the following JSON format ONLY (no markdown, no extra text):
    {
      "summary": "Brief summary of the report",
      "keyFindings": ["finding 1", "finding 2"],
      "abnormalValues": [
        {
          "parameter": "parameter name",
          "value": "reported value",
          "normalRange": "normal range",
          "concern": "brief concern"
        }
      ],
      "riskInsights": ["insight 1", "insight 2"],
      "recommendations": ["recommendation 1", "recommendation 2"],
      "overallHealth": "Good/Fair/Needs Attention/Critical",
      "disclaimer": "This AI analysis is for informational purposes only and not a substitute for professional medical advice."
    }
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid AI response format');

  return JSON.parse(jsonMatch[0]);
};

module.exports = { predictDiseases, analyzeReport };
