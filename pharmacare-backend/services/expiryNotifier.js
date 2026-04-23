const Medicine = require('../models/Medicine');
const { isMailerConfigured, sendEmail } = require('../utils/mailer');

const EXPIRY_ALERT_DAYS_BEFORE = Number(process.env.EXPIRY_ALERT_DAYS_BEFORE || 3);
const CHECK_INTERVAL_MS = Number(process.env.EXPIRY_CHECK_INTERVAL_MS || 60 * 60 * 1000);

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const hasAlertForToday = (sentDates, todayStart) => {
  return (sentDates || []).some((d) => startOfDay(d).getTime() === todayStart.getTime());
};

const formatExpiryDate = (expiryDate) => {
  return new Date(expiryDate).toLocaleDateString('en-GB');
};

const createEmailContent = (userName, medicineName, expiryDate, daysLeft) => {
  const dayLabel = daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;

  return {
    subject: `Medicine Expiry Alert: ${medicineName}`,
    text: `Hi ${userName || 'User'},\n\nYour medicine "${medicineName}" will expire ${dayLabel} (${formatExpiryDate(expiryDate)}).\nPlease plan a refill or replacement to avoid interruption.\n\n- PharmaCare`,
    html: `
      <p>Hi ${userName || 'User'},</p>
      <p>Your medicine <strong>${medicineName}</strong> will expire <strong>${dayLabel}</strong> (${formatExpiryDate(expiryDate)}).</p>
      <p>Please plan a refill or replacement to avoid interruption.</p>
      <p>- PharmaCare</p>
    `,
  };
};

const runExpiryCheck = async () => {
  if (!isMailerConfigured()) {
    console.warn('Expiry notifier skipped: SMTP is not configured.');
    return;
  }

  const todayStart = startOfDay(new Date());
  const windowEnd = endOfDay(new Date(todayStart.getTime() + EXPIRY_ALERT_DAYS_BEFORE * 24 * 60 * 60 * 1000));

  const medicines = await Medicine.find({
    expiryDate: { $gte: todayStart, $lte: windowEnd },
  }).populate('user', 'name email notifications');

  for (const medicine of medicines) {
    const user = medicine.user;
    if (!user || !user.email) {
      continue;
    }

    const canSend = user.notifications?.expiryAlerts && user.notifications?.emailNotifications;
    if (!canSend) {
      continue;
    }

    const medicineExpiryStart = startOfDay(medicine.expiryDate);
    const daysLeft = Math.round((medicineExpiryStart.getTime() - todayStart.getTime()) / (24 * 60 * 60 * 1000));

    if (daysLeft < 0 || daysLeft > EXPIRY_ALERT_DAYS_BEFORE) {
      continue;
    }

    if (hasAlertForToday(medicine.expiryAlertSentDates, todayStart)) {
      continue;
    }

    const content = createEmailContent(user.name, medicine.name, medicine.expiryDate, daysLeft);

    try {
      await sendEmail({
        to: user.email,
        subject: content.subject,
        text: content.text,
        html: content.html,
      });

      medicine.expiryAlertSentDates = medicine.expiryAlertSentDates || [];
      medicine.expiryAlertSentDates.push(new Date());
      await medicine.save();
    } catch (error) {
      console.error(`Failed to send expiry email for medicine ${medicine._id}:`, error.message);
    }
  }
};

const startExpiryNotifier = () => {
  runExpiryCheck().catch((err) => {
    console.error('Initial expiry notifier run failed:', err.message);
  });

  setInterval(() => {
    runExpiryCheck().catch((err) => {
      console.error('Scheduled expiry notifier run failed:', err.message);
    });
  }, CHECK_INTERVAL_MS);

  console.log(
    `Expiry notifier started (alerts from ${EXPIRY_ALERT_DAYS_BEFORE} days before expiry, check every ${Math.round(
      CHECK_INTERVAL_MS / 60000
    )} min).`
  );
};

module.exports = {
  startExpiryNotifier,
  runExpiryCheck,
};
