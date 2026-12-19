// Branded HTML & plain-text email templates (zero third-party branding).
// All user-supplied values are strictly HTML-escaped and newline-stripped for headers.

const WHATSAPP_NUMBER = '923126838112';
const SITE_URL = 'https://bachahussain.me';
const OWNER_NAME = 'Bacha Hussain';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cleanHeader(value, maxLen = 180) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

export function buildIcsContent(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date || '') || !/^\d{4}$/.test(data.slotHhmm || '')) {
    return null;
  }
  const [y, m, d] = data.date.split('-').map(Number);
  const hh = Number(data.slotHhmm.slice(0, 2));
  const mm = Number(data.slotHhmm.slice(2, 4));
  const startUtc = new Date(Date.UTC(y, m - 1, d, hh - 5, mm, 0));
  const endUtc = new Date(startUtc.getTime() + 45 * 60 * 1000);
  const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const desc = [
    `Booking ID: ${data.bookingId}`,
    `Service: ${data.serviceCategoryTitle}`,
    `Focus: ${(data.consultationOptions || []).join(', ')}`,
    `Meeting Type: ${data.meetingType}`,
    `Brief: ${data.description}`
  ].join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bacha Hussain//Consultation Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${data.bookingId}@bachahussain.me`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startUtc)}`,
    `DTEND:${fmt(endUtc)}`,
    `SUMMARY:${esc(`Consultation: ${data.serviceCategoryTitle}`)}`,
    `DESCRIPTION:${esc(desc)}`,
    `LOCATION:${esc(data.meetingType)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function detailRow(label, value, shaded = false) {
  const bg = shaded ? 'background-color:#f8fafc;' : 'background-color:#ffffff;';
  return `<tr>
    <td style="padding:11px 16px;${bg}border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:11px 16px;${bg}border-bottom:1px solid #e2e8f0;font-size:13px;color:#0f172a;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
  </tr>`;
}

export function buildCustomerBookingEmail(data) {
  const optionsText = (data.consultationOptions || []).join(', ');
  const extraEntries = Object.entries(data.categoryDetails || {});
  const extraHtml = extraEntries.length
    ? extraEntries.map(([label, val]) => `<p style="margin:0 0 6px;font-size:13px;color:#334155;"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(val)}</p>`).join('')
    : '<p style="margin:0;font-size:13px;color:#64748b;">None provided</p>';

  const subject = cleanHeader(`Booking Confirmed: ${data.serviceCategoryTitle} - ${data.readableDate}`, 160);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:'Segoe UI',Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0f172a;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 18px 44px rgba(0,0,0,0.35);">
          <tr><td style="height:5px;background-color:#f59e0b;font-size:0;line-height:0;">&nbsp;</td></tr>
          <tr>
            <td style="background-color:#0b1120;padding:28px 32px;text-align:center;">
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin:0 auto 14px;">
                <tr>
                  <td style="width:54px;height:54px;border-radius:14px;background-color:#f59e0b;color:#0b1120;font-size:21px;font-weight:800;letter-spacing:1px;text-align:center;vertical-align:middle;">BH</td>
                </tr>
              </table>
              <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#fbbf24;">${OWNER_NAME} &middot; Digital Solutions</p>
              <h1 style="margin:0 0 12px;font-size:24px;font-weight:700;color:#ffffff;">Consultation Confirmed</h1>
              <span style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:#064e3b;border:1px solid #10b981;color:#6ee7b7;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;">&#10003; Time Slot Reserved</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 10px;">
              <p style="margin:0 0 10px;font-size:16px;color:#0f172a;line-height:1.5;">Hi <strong>${escapeHtml(data.fullName)}</strong>,</p>
              <p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.6;">
                Thank you for booking a consultation with me. Your time slot is reserved and a calendar invite (<code>.ics</code>) is attached to this email.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fffbeb;border:1px solid #fcd34d;border-radius:10px;margin-bottom:22px;">
                <tr>
                  <td style="padding:14px 18px;text-align:center;">
                    <span style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#92400e;display:block;margin-bottom:4px;">Booking ID</span>
                    <span style="font-family:Consolas,Menlo,monospace;font-size:18px;font-weight:800;letter-spacing:1px;color:#0b1120;">${escapeHtml(data.bookingId)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;border-collapse:separate;">
                ${detailRow('Service Category', data.serviceCategoryTitle, true)}
                ${detailRow('Consultation Focus', optionsText, false)}
                ${detailRow('Date', data.readableDate, true)}
                ${detailRow('Time Slot', `${data.timeSlot} (${data.timezone})`, false)}
                ${detailRow('Meeting Type', data.meetingType, true)}
                ${detailRow('Company', data.companyName || 'Not provided', false)}
                ${detailRow('Budget Range', data.budgetRange || 'Not specified', true)}
              </table>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;background-color:#f8fafc;border-left:4px solid #f59e0b;border-radius:6px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#475569;">Project / Business Brief</p>
                    <p style="margin:0 0 12px;font-size:13px;color:#0f172a;line-height:1.55;">${escapeHtml(data.description).replace(/\n/g, '<br>')}</p>
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#475569;">Additional Details</p>
                    ${extraHtml}
                  </td>
                </tr>
              </table>
              <p style="margin:20px 0 18px;font-size:14px;color:#475569;line-height:1.6;">
                I will follow up shortly with your meeting link. If you need to reschedule or ask a quick question before our session, simply reply to this email or reach me on WhatsApp.
              </p>
              <table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin:0 auto;">
                <tr>
                  <td style="padding:0 6px 8px;">
                    <a href="https://wa.me/${WHATSAPP_NUMBER}" style="display:inline-block;padding:12px 22px;background-color:#f59e0b;color:#0b1120;text-decoration:none;border-radius:8px;font-size:13px;font-weight:700;">Message on WhatsApp</a>
                  </td>
                  <td style="padding:0 6px 8px;">
                    <a href="${SITE_URL}" style="display:inline-block;padding:12px 22px;background-color:#0f172a;color:#ffffff;text-decoration:none;border-radius:8px;font-size:13px;font-weight:700;">Visit Portfolio</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#0b1120;padding:20px 32px;text-align:center;">
              <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#ffffff;">${OWNER_NAME}</p>
              <p style="margin:0 0 8px;font-size:12px;color:#94a3b8;">Full-Stack Developer &middot; E-Commerce &middot; Digital Marketing &middot; AI Solutions</p>
              <p style="margin:0;font-size:12px;color:#fbbf24;">
                <a href="${SITE_URL}" style="color:#fbbf24;text-decoration:none;">bachahussain.me</a> &nbsp;&middot;&nbsp; +92 312 6838112
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `CONSULTATION CONFIRMED — ${data.bookingId}`,
    `Hi ${data.fullName},`,
    `Your consultation slot is reserved.`,
    ``,
    `Booking ID: ${data.bookingId}`,
    `Service: ${data.serviceCategoryTitle}`,
    `Focus: ${optionsText}`,
    `Date: ${data.readableDate}`,
    `Time: ${data.timeSlot} (${data.timezone})`,
    `Meeting Type: ${data.meetingType}`,
    `Company: ${data.companyName || 'Not provided'}`,
    `Budget: ${data.budgetRange || 'Not specified'}`,
    ``,
    `Brief: ${data.description}`,
    ``,
    `Reply to this email or message WhatsApp (+92 312 6838112) anytime.`,
    `${OWNER_NAME} — ${SITE_URL}`
  ].join('\n');

  return { subject, html, text };
}

export function buildAdminBookingEmail(data) {
  const optionsText = (data.consultationOptions || []).join(', ');
  const extraRows = Object.entries(data.categoryDetails || {})
    .map(([k, v], i) => detailRow(k, v, i % 2 === 1))
    .join('');

  const subject = cleanHeader(`New Booking [${data.bookingId}]: ${data.serviceCategoryTitle} - ${data.fullName}`, 160);

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
    <tr>
      <td style="background:#0b1120;padding:20px 24px;border-bottom:4px solid #f59e0b;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#fbbf24;">New Consultation Booking</p>
        <h2 style="margin:0;font-size:20px;color:#ffffff;">${escapeHtml(data.serviceCategoryTitle)}</h2>
        <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Booking ID: <strong style="color:#fef08a;">${escapeHtml(data.bookingId)}</strong></p>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;border-collapse:separate;">
          ${detailRow('Client Name', data.fullName, true)}
          ${detailRow('Client Email', data.email, false)}
          ${detailRow('Company', data.companyName || 'Not provided', true)}
          ${detailRow('Date', data.readableDate, false)}
          ${detailRow('Time Slot', `${data.timeSlot} (${data.timezone})`, true)}
          ${detailRow('Meeting Type', data.meetingType, false)}
          ${detailRow('Budget Range', data.budgetRange || 'Not specified', true)}
          ${detailRow('Focus Options', optionsText, false)}
          ${extraRows}
        </table>
        <div style="margin-top:16px;padding:14px;background:#f8fafc;border-left:4px solid #f59e0b;border-radius:6px;font-size:13px;color:#0f172a;line-height:1.55;">
          <strong>Project / Business Brief:</strong><br>${escapeHtml(data.description).replace(/\n/g, '<br>')}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `New Booking ${data.bookingId}\nClient: ${data.fullName} (${data.email})\nService: ${data.serviceCategoryTitle}\nFocus: ${optionsText}\nDate: ${data.readableDate} | ${data.timeSlot}\nMeeting: ${data.meetingType}\nBudget: ${data.budgetRange || 'Not specified'}\nBrief: ${data.description}`;
  return { subject, html, text };
}

export function buildAdminContactEmail(data) {
  const subject = cleanHeader(`Portfolio Inquiry: ${data.subject}`, 160);
  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
    <tr>
      <td style="background:#0b1120;padding:18px 24px;border-bottom:4px solid #f59e0b;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#fbbf24;">New Contact Form Message</p>
        <h2 style="margin:0;font-size:19px;color:#ffffff;">${escapeHtml(data.subject)}</h2>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;border-collapse:separate;margin-bottom:16px;">
          ${detailRow('From', data.fullName, true)}
          ${detailRow('Email', data.email, false)}
        </table>
        <div style="padding:14px;background:#f8fafc;border-left:4px solid #f59e0b;border-radius:6px;font-size:14px;color:#0f172a;line-height:1.6;">
          ${escapeHtml(data.message).replace(/\n/g, '<br>')}
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
  const text = `From: ${data.fullName} (${data.email})\nSubject: ${data.subject}\n\n${data.message}`;
  return { subject, html, text };
}
