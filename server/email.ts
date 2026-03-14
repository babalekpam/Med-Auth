import { randomBytes } from "crypto";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = "info@track-med.com";
const FROM_NAME = "ARGILETTE MedAuth";

function escHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function sendEmail({ to, subject, html, replyTo, headers }: { to: string; subject: string; html: string; replyTo?: string; headers?: Record<string, string> }) {
  const payload: Record<string, any> = {
    from: `${FROM_NAME} <${FROM_EMAIL}>`,
    to: [to],
    subject,
    html,
  };
  if (replyTo) payload.reply_to = replyTo;
  if (headers) payload.headers = headers;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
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

export const PAYER_EMAILS: Record<string, string> = {
  "UnitedHealthcare": "priorauth@uhc.com",
  "Aetna": "precertification@aetna.com",
  "Blue Cross Blue Shield": "priorauth@bcbs.com",
  "Cigna": "precertification@cigna.com",
  "Humana": "priorauth@humana.com",
  "Anthem": "priorauth@anthem.com",
  "Medicare": "priorauth@cms.hhs.gov",
  "Medicaid": "priorauth@medicaid.gov",
  "Molina Healthcare": "priorauth@molinahealthcare.com",
  "Centene": "priorauth@centene.com",
  "Kaiser Permanente": "priorauth@kp.org",
  "Tricare": "priorauth@tricare.mil",
  "Elevance Health": "priorauth@elevancehealth.com",
  "CVS Health / Caremark": "priorauth@caremark.com",
  "Highmark": "priorauth@highmark.com",
  "Health Care Service Corporation (HCSC)": "priorauth@hcsc.net",
  "Independence Blue Cross": "priorauth@ibx.com",
  "Wellcare": "priorauth@wellcare.com",
  "Amerigroup": "priorauth@amerigroup.com",
  "CareSource": "priorauth@caresource.com",
  "Oscar Health": "priorauth@hioscar.com",
  "Bright Health": "priorauth@brighthealthplan.com",
  "Devoted Health": "priorauth@devoted.com",
  "Clover Health": "priorauth@cloverhealth.com",
  "Alignment Healthcare": "priorauth@ahcusa.com",
  "Friday Health Plans": "priorauth@fridayhealthplans.com",
  "Ambetter": "priorauth@ambetter.com",
  "Paramount Advantage": "priorauth@paramounthealthcare.com",
  "SelectHealth": "priorauth@selecthealth.org",
  "Priority Health": "priorauth@priorityhealth.com",
  "Geisinger Health Plan": "priorauth@geisinger.edu",
  "MVP Health Care": "priorauth@mvphealthcare.com",
  "Blue Shield of California": "priorauth@blueshieldca.com",
  "Premera Blue Cross": "priorauth@premera.com",
  "Regence": "priorauth@regence.com",
  "EmblemHealth": "priorauth@emblemhealth.com",
  "Horizon Blue Cross Blue Shield": "priorauth@horizonblue.com",
  "Florida Blue": "priorauth@floridablue.com",
  "CareFirst BlueCross BlueShield": "priorauth@carefirst.com",
  "Medical Mutual": "priorauth@medmutual.com",
  "HAP (Health Alliance Plan)": "priorauth@hap.org",
};

export async function sendAppealEmail({
  payerEmail,
  payerName,
  authId,
  patient,
  dob,
  cpt,
  procedureName,
  icd,
  dx,
  physician,
  practiceName,
  practiceEmail,
  urgency,
  appealText,
}: {
  payerEmail: string;
  payerName: string;
  authId: string;
  patient: string;
  dob: string;
  cpt: string;
  procedureName: string;
  icd: string;
  dx: string;
  physician: string;
  practiceName: string;
  practiceEmail?: string;
  urgency: string;
  appealText: string;
}): Promise<{ id: string }> {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const urgencyBadge = urgency === "urgent"
    ? '<span style="display:inline-block;background:#dc2626;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;letter-spacing:1px;">URGENT</span>'
    : urgency === "emergency"
    ? '<span style="display:inline-block;background:#7c2d12;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;letter-spacing:1px;">EMERGENCY</span>'
    : '<span style="display:inline-block;background:#f59e0b;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;">APPEAL</span>';

  const ePatient = escHtml(patient);
  const eDob = escHtml(dob);
  const eCpt = escHtml(cpt);
  const eProcedure = escHtml(procedureName);
  const eIcd = escHtml(icd);
  const eDx = escHtml(dx);
  const ePhysician = escHtml(physician);
  const ePractice = escHtml(practiceName);
  const eAuthId = escHtml(authId);
  const eAppealText = escHtml(appealText).replace(/\n/g, "<br>");

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 20px;">
    <tr><td align="center">
      <table width="650" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">
        <tr><td style="background:linear-gradient(135deg,#7c2d12,#b45309);padding:28px 40px;">
          <table width="100%"><tr>
            <td><h1 style="color:#fff;margin:0;font-size:22px;font-weight:800;">ARGILETTE</h1>
            <p style="color:rgba(255,255,255,0.5);margin:2px 0 0;font-size:10px;letter-spacing:3px;">MEDAUTH</p></td>
            <td align="right" style="vertical-align:middle;">${urgencyBadge}</td>
          </tr></table>
        </td></tr>

        <tr><td style="padding:32px 40px 16px;">
          <h2 style="color:#1a1a2e;margin:0 0 4px;font-size:20px;">Appeal of Prior Authorization Denial</h2>
          <p style="color:#64748b;font-size:13px;margin:0;">Authorization ID: <strong style="color:#1a1a2e;">${eAuthId}</strong> &nbsp;|&nbsp; Date: ${today}</p>
        </td></tr>

        <tr><td style="padding:0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:16px 0;">
            <tr style="background:#fef3c7;">
              <td colspan="2" style="padding:10px 16px;font-size:12px;font-weight:700;color:#92400e;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Appeal Summary</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;width:40%;border-bottom:1px solid #f1f5f9;">Patient</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${ePatient}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">DOB</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eDob}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Procedure</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">CPT ${eCpt} — ${eProcedure}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Diagnosis</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">ICD-10 ${eIcd} — ${eDx}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;">Requesting Practice</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;">${ePractice}</td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 40px;">
          <div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:0 0 16px;">
            <div style="background:#f8fafc;padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Appeal Letter</div>
            <div style="padding:20px 16px;font-size:14px;color:#1a1a2e;line-height:1.7;">
              ${eAppealText}
            </div>
          </div>
        </td></tr>

        <tr><td style="padding:16px 40px 32px;">
          <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0;">
            This appeal has been submitted electronically via ARGILETTE MedAuth on behalf of the requesting provider.
            Please review this appeal and respond with your determination. For questions, please contact the requesting practice directly.
          </p>
        </td></tr>

        <tr><td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;">
          <table width="100%"><tr>
            <td style="color:#94a3b8;font-size:11px;">ARGILETTE MedAuth<br>Enterprise Prior Authorization Platform</td>
            <td align="right" style="color:#94a3b8;font-size:11px;">HIPAA Compliant<br>Secure Electronic Submission</td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const urgencyPrefix = urgency === "urgent" ? "[URGENT] " : urgency === "emergency" ? "[EMERGENCY] " : "";
  return await sendEmail({
    to: payerEmail,
    subject: `${urgencyPrefix}APPEAL — Prior Authorization ${authId} — ${practiceName} — ${patient} — CPT ${cpt}`,
    html,
    replyTo: practiceEmail || FROM_EMAIL,
    headers: {
      "X-Entity-Ref-ID": `appeal-${authId}`,
      "X-Mailer": "ARGILETTE-MedAuth",
      "List-Unsubscribe": `<mailto:${FROM_EMAIL}?subject=unsubscribe>`,
    },
  });
}

export async function sendPayerSubmission({
  payerEmail,
  payerName,
  authId,
  patient,
  dob,
  cpt,
  procedureName,
  icd,
  dx,
  physician,
  practiceName,
  practiceEmail,
  urgency,
  notes,
  memberId,
  groupNumber,
  subscriberName,
  subscriberDob,
  planType,
}: {
  payerEmail: string;
  payerName: string;
  authId: string;
  patient: string;
  dob: string;
  cpt: string;
  procedureName: string;
  icd: string;
  dx: string;
  physician: string;
  practiceName: string;
  practiceEmail?: string;
  urgency: string;
  notes?: string | null;
  memberId?: string | null;
  groupNumber?: string | null;
  subscriberName?: string | null;
  subscriberDob?: string | null;
  planType?: string | null;
}): Promise<{ id: string }> {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const urgencyBadge = urgency === "urgent"
    ? '<span style="display:inline-block;background:#dc2626;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;letter-spacing:1px;">URGENT</span>'
    : urgency === "emergency"
    ? '<span style="display:inline-block;background:#7c2d12;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;letter-spacing:1px;">EMERGENCY</span>'
    : '<span style="display:inline-block;background:#16a34a;color:#fff;padding:3px 12px;border-radius:4px;font-size:12px;font-weight:700;">STANDARD</span>';

  const ePatient = escHtml(patient);
  const eDob = escHtml(dob);
  const eCpt = escHtml(cpt);
  const eProcedure = escHtml(procedureName);
  const eIcd = escHtml(icd);
  const eDx = escHtml(dx);
  const ePhysician = escHtml(physician);
  const ePractice = escHtml(practiceName);
  const eAuthId = escHtml(authId);
  const ePayerName = escHtml(payerName);
  const eNotes = notes ? escHtml(notes).replace(/\n/g, "<br>") : null;
  const eMemberId = memberId ? escHtml(memberId) : null;
  const eGroupNumber = groupNumber ? escHtml(groupNumber) : null;
  const eSubscriberName = subscriberName ? escHtml(subscriberName) : null;
  const eSubscriberDob = subscriberDob ? escHtml(subscriberDob) : null;
  const ePlanType = planType ? escHtml(planType) : null;

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 20px;">
    <tr><td align="center">
      <table width="650" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">
        <tr><td style="background:linear-gradient(135deg,#0f1b2d,#1a3a5c);padding:28px 40px;">
          <table width="100%"><tr>
            <td><h1 style="color:#fff;margin:0;font-size:22px;font-weight:800;">ARGILETTE</h1>
            <p style="color:rgba(255,255,255,0.5);margin:2px 0 0;font-size:10px;letter-spacing:3px;">MEDAUTH</p></td>
            <td align="right" style="vertical-align:middle;">${urgencyBadge}</td>
          </tr></table>
        </td></tr>

        <tr><td style="padding:32px 40px 16px;">
          <h2 style="color:#1a1a2e;margin:0 0 4px;font-size:20px;">Prior Authorization Request</h2>
          <p style="color:#64748b;font-size:13px;margin:0;">Authorization ID: <strong style="color:#1a1a2e;">${eAuthId}</strong> &nbsp;|&nbsp; Date: ${today}</p>
        </td></tr>

        <tr><td style="padding:0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:16px 0;">
            <tr style="background:#f8fafc;">
              <td colspan="2" style="padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Patient Information</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;width:40%;border-bottom:1px solid #f1f5f9;">Patient Name</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${ePatient}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Date of Birth</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eDob}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;">Ordering Physician</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;">${ePhysician}</td>
            </tr>
          </table>
        </td></tr>

        ${eMemberId ? `<tr><td style="padding:0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:0 0 16px;">
            <tr style="background:#f8fafc;">
              <td colspan="2" style="padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Insurance Coverage</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;width:40%;border-bottom:1px solid #f1f5f9;">Member / Policy ID</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eMemberId}</td>
            </tr>
            ${eGroupNumber ? `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Group Number</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eGroupNumber}</td>
            </tr>` : ''}
            ${ePlanType ? `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Plan Type</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${ePlanType}</td>
            </tr>` : ''}
            ${eSubscriberName ? `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;${eSubscriberDob ? 'border-bottom:1px solid #f1f5f9;' : ''}">Subscriber</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;${eSubscriberDob ? 'border-bottom:1px solid #f1f5f9;' : ''}">${eSubscriberName}</td>
            </tr>${eSubscriberDob ? `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;">Subscriber DOB</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;">${eSubscriberDob}</td>
            </tr>` : ''}` : `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;">Subscriber</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;">Self (Patient)</td>
            </tr>`}
          </table>
        </td></tr>` : ''}

        <tr><td style="padding:0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:0 0 16px;">
            <tr style="background:#f8fafc;">
              <td colspan="2" style="padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Procedure &amp; Diagnosis</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;width:40%;border-bottom:1px solid #f1f5f9;">CPT Code</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eCpt}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Procedure</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eProcedure}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">ICD-10 Code</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${eIcd}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;">Diagnosis</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;">${eDx}</td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:0 0 16px;">
            <tr style="background:#f8fafc;">
              <td colspan="2" style="padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e2e8f0;">Request Details</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;width:40%;border-bottom:1px solid #f1f5f9;">Insurance Payer</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${ePayerName}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;border-bottom:1px solid #f1f5f9;">Requesting Practice</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;border-bottom:1px solid #f1f5f9;">${ePractice}</td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;${eNotes ? 'border-bottom:1px solid #f1f5f9;' : ''}">Urgency</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;font-weight:600;${eNotes ? 'border-bottom:1px solid #f1f5f9;' : ''}">${urgency.charAt(0).toUpperCase() + urgency.slice(1)}</td>
            </tr>
            ${eNotes ? `<tr>
              <td style="padding:12px 16px;font-size:14px;color:#64748b;vertical-align:top;">Clinical Notes</td>
              <td style="padding:12px 16px;font-size:14px;color:#1a1a2e;line-height:1.5;">${eNotes}</td>
            </tr>` : ""}
          </table>
        </td></tr>

        <tr><td style="padding:16px 40px 32px;">
          <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0;">
            This prior authorization request has been submitted electronically via ARGILETTE MedAuth on behalf of the requesting provider. 
            Please process this request and respond with your determination. For questions regarding this submission, 
            please contact the requesting practice directly.
          </p>
        </td></tr>

        <tr><td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;">
          <table width="100%"><tr>
            <td style="color:#94a3b8;font-size:11px;">ARGILETTE MedAuth<br>Enterprise Prior Authorization Platform</td>
            <td align="right" style="color:#94a3b8;font-size:11px;">HIPAA Compliant<br>Secure Electronic Submission</td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const urgencyPrefix = urgency === "urgent" ? "[URGENT] " : urgency === "emergency" ? "[EMERGENCY] " : "";
  return await sendEmail({
    to: payerEmail,
    subject: `${urgencyPrefix}Prior Authorization Request — ${authId} — ${practiceName} — ${patient} — CPT ${cpt}`,
    html,
    replyTo: practiceEmail || FROM_EMAIL,
    headers: {
      "X-Entity-Ref-ID": authId,
      "X-Mailer": "ARGILETTE-MedAuth",
      "List-Unsubscribe": `<mailto:${FROM_EMAIL}?subject=unsubscribe>`,
    },
  });
}
