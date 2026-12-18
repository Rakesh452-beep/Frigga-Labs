const nodemailer = require('nodemailer');

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

async function sendOtpEmail({ to, name, otp }) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const subject = 'Your Connection Desk verification code';
  const text = `Hi ${name || 'there'},\n\nYour Connection Desk OTP code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you did not create this account, you can ignore this email.`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
      <h2 style="margin-bottom:8px;">Connection Desk</h2>
      <p>Hi ${name || 'there'},</p>
      <p>Your verification code is:</p>
      <p style="font-size:28px;font-weight:700;letter-spacing:4px;margin:16px 0;">${otp}</p>
      <p>This code expires in <strong>10 minutes</strong>.</p>
      <p style="color:#666;font-size:13px;">If you did not create this account, you can ignore this email.</p>
    </div>
  `;

  await transporter.sendMail({ from, to, subject, text, html });
  return { sent: true };
}

async function sendConnectionAcceptedEmail({ to, name, otherName }) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const safeName = name || 'there';
  const safeOther = otherName || 'a student';
  const subject = `You are now connected with ${safeOther} on Connection Desk`;
  const text = `Hi ${safeName},\n\nGreat news! You and ${safeOther} are now connected on Connection Desk.\n\nYou can now message each other and start collaborating.\n\n- Connection Desk`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
      <h2 style="margin-bottom:8px;">Connection Desk</h2>
      <p>Hi ${safeName},</p>
      <p>Great news! You and <strong>${safeOther}</strong> are now connected on Connection Desk.</p>
      <p>You can now message each other and start collaborating.</p>
      <p style="margin-top:20px;">
        <span style="display:inline-block;background:#4f8cff;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;">You're connected 🎉</span>
      </p>
      <p style="color:#666;font-size:13px;margin-top:20px;">- Connection Desk</p>
    </div>
  `;

  await transporter.sendMail({ from, to, subject, text, html });
  return { sent: true };
}

module.exports = { sendOtpEmail, sendConnectionAcceptedEmail };
