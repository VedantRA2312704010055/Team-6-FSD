const nodemailer = require('nodemailer');
const dns = require('dns');

// Prioritize IPv4 to prevent ENETUNREACH errors on platforms like Vercel and Render
dns.setDefaultResultOrder('ipv4first');

const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpSecure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';

const isMailerConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_FROM
  );
};

let transporter = null;

const getTransporter = () => {
  if (!isMailerConfigured()) {
    return null;
  }

  const smtpHost = String(process.env.SMTP_HOST || '').trim();
  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  return transporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  const smtpTransport = getTransporter();
  if (!smtpTransport) {
    throw new Error('SMTP is not configured.');
  }

  return smtpTransport.sendMail({
    from: String(process.env.SMTP_FROM || '').trim(),
    to,
    subject,
    text,
    html,
  });
};

module.exports = {
  isMailerConfigured,
  sendEmail,
};
