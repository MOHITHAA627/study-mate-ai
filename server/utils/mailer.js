/**
 * Gmail App Password setup:
 * Go to Google Account → Security → 2-Step Verification → App Passwords →
 * generate one for "Mail" and paste it in .env as EMAIL_PASS
 */

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendOTPEmail(toEmail, toName, otpCode) {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Password Reset Code</title>
      </head>
      <body style="margin:0;padding:0;background:#f4f4f8;font-family:Arial,Helvetica,sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f8;padding:32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.08);">
                <tr>
                  <td style="background:linear-gradient(135deg,#7c3aed,#0ea5e9);padding:24px;text-align:center;">
                    <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">StudyMate AI</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px 28px;text-align:center;">
                    <p style="margin:0 0 12px;color:#374151;font-size:16px;">Hi ${toName},</p>
                    <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.5;">
                      Use the code below to reset your password.
                    </p>
                    <div style="display:inline-block;background:#f3f4f6;border:2px dashed #7c3aed;border-radius:12px;padding:20px 32px;margin-bottom:24px;">
                      <span style="font-size:36px;font-weight:700;letter-spacing:8px;color:#7c3aed;">${otpCode}</span>
                    </div>
                    <p style="margin:0 0 8px;color:#ef4444;font-size:14px;font-weight:600;">
                      Valid for 10 minutes
                    </p>
                    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.5;">
                      Do not share this code with anyone.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f9fafb;padding:16px 28px;text-align:center;border-top:1px solid #e5e7eb;">
                    <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.5;">
                      StudyMate AI — If you didn't request this, ignore this email
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: "Your StudyMate AI Password Reset Code",
    html,
  });
}
