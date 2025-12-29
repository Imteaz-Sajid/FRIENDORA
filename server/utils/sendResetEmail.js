const nodemailer = require('nodemailer');

// Create transporter using Gmail SMTP and environment variables
function createTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error('EMAIL_USER and EMAIL_PASS must be set in environment variables');
  }

  // Allow optional override of port via env; default to 465 (secure) but support 587
  const port = process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 465;
  const secure = port === 465;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port,
    secure,
    auth: {
      user,
      pass
    }
  });

  return transporter;
}

/**
 * sendResetEmail(userEmail, resetToken)
 * Sends a styled HTML password reset email using Gmail SMTP.
 * - userEmail: recipient email
 * - resetToken: the unhashed token to include in the reset URL
 */
async function sendResetEmail(userEmail, resetToken) {
  if (!userEmail) throw new Error('Recipient email is required');
  if (!resetToken) throw new Error('Reset token is required');

  const transporter = createTransporter();

  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Reset your password</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background:#f4f6f8; margin:0; padding:30px;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,0.08);">
          <div style="padding:24px 32px;background:linear-gradient(90deg,#667eea,#764ba2);color:white;text-align:center;">
            <h1 style="margin:0;font-size:20px;">Friendora</h1>
            <p style="margin:6px 0 0 0;opacity:0.95;font-size:13px;">Password Reset</p>
          </div>
          <div style="padding:28px 32px;color:#333;">
            <p style="font-size:15px;margin:0 0 16px 0;">You recently requested to reset your password. Click the button below to proceed.</p>

            <div style="text-align:center;margin:22px 0;">
              <a href="${resetUrl}" style="display:inline-block;padding:12px 22px;background:linear-gradient(90deg,#667eea,#764ba2);color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Reset Password</a>
            </div>

            <p style="font-size:13px;color:#666;margin:0 0 12px 0;">If the button doesn't work, copy and paste the following link into your browser:</p>
            <p style="word-break:break-all;background:#f3f4f6;padding:12px;border-radius:6px;font-size:13px;color:#0b69f2;">${resetUrl}</p>

            <p style="font-size:12px;color:#888;margin-top:16px;">This link will expire in 15 minutes. If you did not request a password reset, you can safely ignore this email.</p>
          </div>
          <div style="background:#fafafa;padding:16px 20px;border-top:1px solid #eee;text-align:center;color:#999;font-size:12px;">
            © ${new Date().getFullYear()} Friendora
          </div>
        </div>
      </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: userEmail,
    subject: 'Friendora — Password Reset',
    text: `Reset your password using this link: ${resetUrl}`,
    html
  };

  // Send and return result or throw on failure
  const info = await transporter.sendMail(mailOptions);
  return info;
}

module.exports = sendResetEmail;
