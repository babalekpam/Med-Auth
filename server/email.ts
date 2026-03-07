import { randomBytes } from "crypto";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = "info@track-med.com";
const FROM_NAME = "ARGILETTE MedAuth";

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [to],
      subject,
      html,
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(JSON.stringify(data.error));
  return data;
}

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export function getTokenExpiry(hours: number = 24): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

function getBaseUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  if (process.env.REPLIT_DOMAINS) return `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`;
  return `http://localhost:${process.env.PORT || 5000}`;
}

export async function sendVerificationEmail(to: string, firstName: string, token: string): Promise<void> {
  const verifyUrl = `${getBaseUrl()}/verify-email?token=${token}`;
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">
        <tr><td style="background:linear-gradient(135deg,#0f1b2d,#1a3a5c);padding:32px 40px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;">ARGILETTE</h1>
          <p style="color:rgba(255,255,255,0.5);margin:4px 0 0;font-size:11px;letter-spacing:3px;">MEDAUTH</p>
        </td></tr>
        <tr><td style="padding:40px;">
          <h2 style="color:#1a1a2e;margin:0 0 8px;">Welcome, ${firstName}!</h2>
          <p style="color:#64748b;font-size:15px;line-height:1.6;margin:0 0 24px;">
            Thank you for creating your ARGILETTE MedAuth account. Please verify your email to activate your account.
          </p>
          <table width="100%"><tr><td align="center" style="padding:8px 0 32px;">
            <a href="${verifyUrl}" style="display:inline-block;background:linear-gradient(135deg,#1a5fb4,#2980b9);color:#fff;text-decoration:none;padding:14px 40px;border-radius:8px;font-size:15px;font-weight:600;">
              Verify Email Address
            </a>
          </td></tr></table>
          <p style="color:#94a3b8;font-size:12px;word-break:break-all;background:#f8fafc;padding:12px;border-radius:6px;">
            ${verifyUrl}
          </p>
          <p style="color:#94a3b8;font-size:12px;">This link expires in 24 hours.</p>
        </td></tr>
        <tr><td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;text-align:center;">
          <p style="color:#94a3b8;font-size:11px;margin:0;">ARGILETTE MedAuth — Enterprise Prior Authorization Platform<br>HIPAA Compliant</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  await sendEmail({ to, subject: "Verify Your Email - ARGILETTE MedAuth", html });
}

export async function sendPasswordResetEmail(to: string, firstName: string, token: string): Promise<void> {
  const resetUrl = `${getBaseUrl()}/reset-password?token=${token}`;
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">
        <tr><td style="background:linear-gradient(135deg,#0f1b2d,#1a3a5c);padding:32px 40px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;">ARGILETTE</h1>
          <p style="color:rgba(255,255,255,0.5);margin:4px 0 0;font-size:11px;letter-spacing:3px;">MEDAUTH</p>
        </td></tr>
        <tr><td style="padding:40px;">
          <h2 style="color:#1a1a2e;margin:0 0 8px;">Password Reset</h2>
          <p style="color:#64748b;font-size:15px;line-height:1.6;margin:0 0 24px;">Hi ${firstName}, we received a request to reset your password.</p>
          <table width="100%"><tr><td align="center" style="padding:8px 0 32px;">
            <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#1a5fb4,#2980b9);color:#fff;text-decoration:none;padding:14px 40px;border-radius:8px;font-size:15px;font-weight:600;">
              Reset Password
            </a>
          </td></tr></table>
          <p style="color:#94a3b8;font-size:12px;word-break:break-all;background:#f8fafc;padding:12px;border-radius:6px;">
            ${resetUrl}
          </p>
          <p style="color:#94a3b8;font-size:12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
        </td></tr>
        <tr><td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;text-align:center;">
          <p style="color:#94a3b8;font-size:11px;margin:0;">ARGILETTE MedAuth — Enterprise Prior Authorization Platform<br>HIPAA Compliant</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  await sendEmail({ to, subject: "Reset Your Password - ARGILETTE MedAuth", html });
}

export async function sendInviteEmail(
  to: string, firstName: string, practiceName: string,
  inviterName: string, inviteUrl: string
): Promise<void> {
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">
        <tr><td style="background:linear-gradient(135deg,#0f1b2d,#1a3a5c);padding:32px 40px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;">ARGILETTE</h1>
          <p style="color:rgba(255,255,255,0.5);margin:4px 0 0;font-size:11px;letter-spacing:3px;">MEDAUTH</p>
        </td></tr>
        <tr><td style="padding:40px;">
          <h2 style="color:#1a1a2e;margin:0 0 8px;">You've been invited, ${firstName}!</h2>
          <p style="color:#64748b;font-size:15px;line-height:1.6;margin:0 0 24px;">
            <strong>${inviterName}</strong> has invited you to join <strong>${practiceName}</strong> on ARGILETTE MedAuth.
          </p>
          <table width="100%"><tr><td align="center" style="padding:8px 0 32px;">
            <a href="${inviteUrl}" style="display:inline-block;background:linear-gradient(135deg,#1a5fb4,#2980b9);color:#fff;text-decoration:none;padding:14px 40px;border-radius:8px;font-size:15px;font-weight:600;">
              Accept Invitation
            </a>
          </td></tr></table>
          <p style="color:#94a3b8;font-size:12px;">This link expires in 48 hours. If you didn't expect this, ignore this email.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  await sendEmail({ to, subject: `You've been invited to ${practiceName} — ARGILETTE MedAuth`, html });
}
