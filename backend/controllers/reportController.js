const asyncHandler = require('express-async-handler');
const Report = require('../models/Report');
const { cloudinary } = require('../config/cloudinary');
const pdfParse = require('pdf-parse');
const { analyzeReport } = require('../services/geminiService');
const axios = require('axios');

/**
 * @desc    Upload a medical report
 * @route   POST /api/reports/upload
 * @access  Private
 */
const uploadReport = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const { title, description, reportType, patientId } = req.body;

  // Determine if patient uploading for themselves or doctor uploading for patient
  const patientUserId = req.user.role === 'doctor' ? patientId : req.user._id;

  const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';

  const report = await Report.create({
    patient: patientUserId,
    uploadedBy: req.user._id,
    title,
    description,
    fileUrl: req.file.path,
    filePublicId: req.file.filename,
    fileType,
    reportType: reportType || 'Other',
  });

  res.status(201).json({ success: true, message: 'Report uploaded', data: report });
});

/**
 * @desc    Analyze a report using AI (PDF only)
 * @route   POST /api/reports/:id/analyze
 * @access  Private
 */
const analyzeReportAI = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  if (report.fileType !== 'pdf') {
    res.status(400);
    throw new Error('AI analysis only supports PDF files');
  }

  // Download PDF from Cloudinary
  let pdfBuffer;
  try {
    const response = await axios.get(report.fileUrl, { responseType: 'arraybuffer' });
    pdfBuffer = Buffer.from(response.data);
  } catch (err) {
    res.status(500);
    throw new Error('Failed to fetch report file');
  }

  // Extract text from PDF
  const pdfData = await pdfParse(pdfBuffer);
  const extractedText = pdfData.text;

  if (!extractedText || extractedText.trim().length < 20) {
    res.status(400);
    throw new Error('Could not extract text from PDF. The PDF may be scanned/image-based.');
  }

  // Send to Gemini for analysis
  const analysis = await analyzeReport(extractedText, report.title);

  // Save AI summary to report
  await Report.findByIdAndUpdate(report._id, { aiSummary: JSON.stringify(analysis) });

  res.json({ success: true, data: analysis });
});

/**
 * @desc    Delete a report
 * @route   DELETE /api/reports/:id
 * @access  Private
 */
const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  // Check ownership
  if (report.uploadedBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this report');
  }

  // Delete from Cloudinary
  if (report.filePublicId) {
    await cloudinary.uploader.destroy(report.filePublicId, { resource_type: 'raw' });
  }

  await Report.findByIdAndDelete(report._id);
  res.json({ success: true, message: 'Report deleted' });
});

module.exports = { uploadReport, analyzeReportAI, deleteReport };
