const isMailerConfigured = () => {
  return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);
};

const sendEmail = async ({ to, subject, text, html }) => {
  if (!isMailerConfigured()) {
    throw new Error('Brevo API key is not configured.');
  }

  const senderName = process.env.BREVO_SENDER_NAME || 'PharmaCare';
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  
  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [
      { email: to }
    ],
    subject: subject,
  };

  if (html) payload.htmlContent = html;
  if (text) payload.textContent = text;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Brevo API Error:', errorData);
      throw new Error(`Failed to send email: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to dispatch email via Brevo:', error.message);
    throw error;
  }
};

module.exports = {
  isMailerConfigured,
  sendEmail,
};
