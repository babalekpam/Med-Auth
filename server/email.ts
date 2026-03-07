import nodemailer from "nodemailer";
import { randomBytes } from "crypto";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "465"),
  secure: parseInt(process.env.SMTP_PORT || "465") === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const FROM_EMAIL = "info@track-med.com";
const FROM_NAME = "ARGILETTE MedAuth";

function getBaseUrl(): string {
  if (process.env.NODE_ENV === "production") {
    return "https://tmbds.com";
  }
  if (process.env.REPLIT_DOMAINS) {
    return `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`;
  }
  return `http://localhost:${process.env.PORT || 5000}`;
}

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export function getTokenExpiry(hours: number = 24): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

export async function sendVerificationEmail(
  to: string,
  firstName: string,
  token: string
): Promise<void> {
  const baseUrl = getBaseUrl();
  const verifyUrl = `${baseUrl}/verify-email?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f9; padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.07);">
          <tr>
            <td style="background: linear-gradient(135deg, #0f1b2d 0%, #1a3a5c 100%); padding:32px 40px; text-align:center;">
              <h1 style="color:#ffffff; margin:0; font-size:24px; font-weight:800; letter-spacing:1px;">ARGILETTE</h1>
              <p style="color:rgba(255,255,255,0.5); margin:4px 0 0; font-size:11px; letter-spacing:3px;">MEDAUTH</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h2 style="color:#1a1a2e; margin:0 0 8px; font-size:22px;">Welcome, ${firstName}!</h2>
              <p style="color:#64748b; font-size:15px; line-height:1.6; margin:0 0 24px;">
                Thank you for creating your ARGILETTE MedAuth account. Please verify your email address to activate your account and access the platform.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 32px;">
                    <a href="${verifyUrl}" style="display:inline-block; background:linear-gradient(135deg, #1a5fb4 0%, #2980b9 100%); color:#ffffff; text-decoration:none; padding:14px 40px; border-radius:8px; font-size:15px; font-weight:600; letter-spacing:0.5px;">
                      Verify Email Address
                    </a>
                  </td>
                </tr>
              </table>
              <p style="color:#94a3b8; font-size:13px; line-height:1.5; margin:0 0 16px;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="color:#3b82f6; font-size:12px; word-break:break-all; background:#f8fafc; padding:12px; border-radius:6px; margin:0 0 24px;">
                ${verifyUrl}
              </p>
              <p style="color:#94a3b8; font-size:12px; margin:0;">
                This link expires in 24 hours. If you didn't create this account, please ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc; padding:20px 40px; border-top:1px solid #e2e8f0; text-align:center;">
              <p style="color:#94a3b8; font-size:11px; margin:0;">
                ARGILETTE MedAuth &mdash; Enterprise Prior Authorization Platform<br>
                HIPAA Compliant &bull; SOC 2 Certified
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: "Verify Your Email - ARGILETTE MedAuth",
    html,
  });
}

export async function sendPasswordResetEmail(
  to: string,
  firstName: string,
  token: string
): Promise<void> {
  const baseUrl = getBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f9; padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.07);">
          <tr>
            <td style="background: linear-gradient(135deg, #0f1b2d 0%, #1a3a5c 100%); padding:32px 40px; text-align:center;">
              <h1 style="color:#ffffff; margin:0; font-size:24px; font-weight:800; letter-spacing:1px;">ARGILETTE</h1>
              <p style="color:rgba(255,255,255,0.5); margin:4px 0 0; font-size:11px; letter-spacing:3px;">MEDAUTH</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h2 style="color:#1a1a2e; margin:0 0 8px; font-size:22px;">Password Reset</h2>
              <p style="color:#64748b; font-size:15px; line-height:1.6; margin:0 0 8px;">
                Hi ${firstName},
              </p>
              <p style="color:#64748b; font-size:15px; line-height:1.6; margin:0 0 24px;">
                We received a request to reset your password. Click the button below to choose a new password.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 32px;">
                    <a href="${resetUrl}" style="display:inline-block; background:linear-gradient(135deg, #1a5fb4 0%, #2980b9 100%); color:#ffffff; text-decoration:none; padding:14px 40px; border-radius:8px; font-size:15px; font-weight:600; letter-spacing:0.5px;">
                      Reset Password
                    </a>
                  </td>
                </tr>
              </table>
              <p style="color:#94a3b8; font-size:13px; line-height:1.5; margin:0 0 16px;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="color:#3b82f6; font-size:12px; word-break:break-all; background:#f8fafc; padding:12px; border-radius:6px; margin:0 0 24px;">
                ${resetUrl}
              </p>
              <p style="color:#94a3b8; font-size:12px; margin:0;">
                This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc; padding:20px 40px; border-top:1px solid #e2e8f0; text-align:center;">
              <p style="color:#94a3b8; font-size:11px; margin:0;">
                ARGILETTE MedAuth &mdash; Enterprise Prior Authorization Platform<br>
                HIPAA Compliant &bull; SOC 2 Certified
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    subject: "Reset Your Password - ARGILETTE MedAuth",
    html,
  });
}
