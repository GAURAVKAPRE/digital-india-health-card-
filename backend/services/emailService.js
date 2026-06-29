const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send a generic email
 */
const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
};

/**
 * Send medication reminder email
 */
const sendMedicationReminder = async (patientEmail, patientName, medicines) => {
  const medicineList = medicines
    .map(
      (m) => `<li><strong>${m.name}</strong> - ${m.dosage} | ${m.frequency} | ${m.instructions || ''}</li>`
    )
    .join('');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #0ea5e9, #0284c7); padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">💊 Medication Reminder</h1>
        <p style="color: #e0f2fe;">Digital India E-Health Card Portal</p>
      </div>
      <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 16px;">Dear <strong>${patientName}</strong>,</p>
        <p>This is a reminder to take your prescribed medications:</p>
        <ul style="background: white; padding: 20px 20px 20px 40px; border-radius: 8px; border-left: 4px solid #0ea5e9;">
          ${medicineList}
        </ul>
        <p style="color: #64748b; font-size: 12px;">
          This reminder was sent by your doctor via the Digital India E-Health Card Portal.
          Please consult your doctor if you have any concerns about your medications.
        </p>
      </div>
    </div>
  `;

  return sendEmail({ to: patientEmail, subject: '💊 Time to take your medication - E-Health Reminder', html });
};

/**
 * Send appointment reminder email
 */
const sendAppointmentReminder = async (patientEmail, patientName, appointment) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">📅 Appointment Reminder</h1>
        <p style="color: #d1fae5;">Digital India E-Health Card Portal</p>
      </div>
      <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 16px;">Dear <strong>${patientName}</strong>,</p>
        <p>You have an upcoming appointment:</p>
        <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981;">
          <p><strong>📅 Date:</strong> ${new Date(appointment.appointmentDate).toLocaleDateString('en-IN')}</p>
          <p><strong>⏰ Time:</strong> ${appointment.timeSlot}</p>
          <p><strong>👨‍⚕️ Doctor:</strong> Dr. ${appointment.doctorName}</p>
          <p><strong>📍 Location:</strong> ${appointment.location || 'To be confirmed'}</p>
          <p><strong>📝 Reason:</strong> ${appointment.reason || 'General Consultation'}</p>
        </div>
        <p style="color: #64748b; font-size: 12px;">
          Please arrive 10 minutes early. Contact your doctor if you need to reschedule.
        </p>
      </div>
    </div>
  `;

  return sendEmail({ to: patientEmail, subject: '📅 Appointment Reminder - E-Health Portal', html });
};

module.exports = { sendEmail, sendMedicationReminder, sendAppointmentReminder };
