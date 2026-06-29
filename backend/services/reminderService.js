const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const { sendMedicationReminder, sendAppointmentReminder } = require('./emailService');
const Appointment = require('../models/Appointment');

/**
 * Start the medication reminder cron job
 * Runs every minute to check for pending reminders
 */
const startReminderCron = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const currentDay = now.getDay();

      // Find active medication reminders for current time
      const reminders = await Reminder.find({
        type: 'medication',
        isActive: true,
        scheduledTime: currentTime,
        $or: [
          { daysOfWeek: { $size: 0 } }, // every day
          { daysOfWeek: currentDay }, // specific day
        ],
      }).populate('patient', 'name email');

      for (const reminder of reminders) {
        const patient = reminder.patient;
        if (!patient || !reminder.email) continue;

        // Avoid duplicate sends within 2 minutes
        if (reminder.lastSent) {
          const diff = (now - reminder.lastSent) / 1000 / 60;
          if (diff < 2) continue;
        }

        const medicines = reminder.message ? [{ name: reminder.title, dosage: reminder.message, frequency: '', instructions: '' }] : [];

        await sendMedicationReminder(reminder.email, patient.name, medicines);

        // Update lastSent
        await Reminder.findByIdAndUpdate(reminder._id, { lastSent: now });
        console.log(`✅ Medication reminder sent to ${patient.name}`);
      }
    } catch (error) {
      console.error('Reminder cron error:', error);
    }
  });

  // Appointment reminder - runs every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      // Find appointments scheduled for tomorrow
      const appointments = await Appointment.find({
        appointmentDate: { $gte: tomorrow, $lt: dayAfterTomorrow },
        status: 'Scheduled',
      })
        .populate('patient', 'name email')
        .populate('doctor', 'name');

      for (const appt of appointments) {
        if (!appt.patient || !appt.patient.email) continue;

        await sendAppointmentReminder(appt.patient.email, appt.patient.name, {
          appointmentDate: appt.appointmentDate,
          timeSlot: appt.timeSlot,
          doctorName: appt.doctor?.name || 'Your Doctor',
          location: appt.location,
          reason: appt.reason,
        });
        console.log(`✅ Appointment reminder sent to ${appt.patient.name}`);
      }
    } catch (error) {
      console.error('Appointment reminder cron error:', error);
    }
  });

  console.log('⏰ Reminder cron jobs started');
};

module.exports = { startReminderCron };
