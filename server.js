import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildAdminBookingEmail,
  buildAdminContactEmail,
  buildCustomerBookingEmail,
  buildIcsContent,
  cleanHeader
} from './email-templates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map();

let cachedTransporter = null;

function getBrevoConfig() {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || process.env.GMAIL_USER || 'hussainllc11@gmail.com').trim();
  return { apiKey, senderEmail, configured: Boolean(apiKey && senderEmail) };
}

function getSmtpConfig() {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  return { user, pass, configured: Boolean(user && pass) };
}

function getActiveProvider() {
  if (getBrevoConfig().configured) return 'brevo';
  if (getSmtpConfig().configured) return 'gmail_smtp';
  return null;
}

async function sendViaBrevo({ toEmail, toName, replyToEmail, replyToName, subject, html, text, attachment }) {
  const { apiKey, senderEmail } = getBrevoConfig();
  const payload = {
    sender: { name: 'Bacha Hussain', email: senderEmail },
    to: [{ email: toEmail, name: toName || toEmail }],
    replyTo: { email: replyToEmail || senderEmail, name: replyToName || 'Bacha Hussain' },
    subject,
    htmlContent: html,
    textContent: text
  };
  if (attachment) {
    payload.attachment = [{
      name: attachment.filename,
      content: Buffer.from(attachment.content, 'utf8').toString('base64')
    }];
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Brevo API ${res.status}: ${errText.slice(0, 200)}`);
  }
}

function getTransporter() {
  const { user, pass, configured } = getSmtpConfig();
  if (!configured) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass }
    });
  }
  return { transporter: cachedTransporter, user };
}

function checkRateLimit(req, res) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({ ok: false, code: 'RATE_LIMITED', error: 'Too many requests. Please try again in a few minutes.' });
    return false;
  }
  entry.count += 1;
  return true;
}

// Periodically prune expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateBuckets.entries()) {
    if (now > val.resetAt) rateBuckets.delete(key);
  }
}, RATE_WINDOW_MS).unref();

app.use(express.json({ limit: '64kb' }));

// Public status endpoint (never returns secrets)
app.get('/api/email-status', (_req, res) => {
  const provider = getActiveProvider();
  res.json({ configured: Boolean(provider), provider });
});

app.post('/api/send-booking-email', async (req, res) => {
  if (!checkRateLimit(req, res)) return;

  const provider = getActiveProvider();
  if (!provider) {
    res.status(503).json({ ok: false, code: 'SMTP_NOT_CONFIGURED', error: 'Email provider not configured on server.' });
    return;
  }

  const body = req.body || {};
  const bookingId = cleanHeader(body.bookingId, 80);
  const fullName = cleanHeader(body.fullName, 120);
  const email = cleanHeader(body.email, 160);
  const serviceCategoryTitle = cleanHeader(body.serviceCategoryTitle, 100);
  const description = String(body.description || '').trim().slice(0, 2000);
  const date = cleanHeader(body.date, 10);
  const slotHhmm = cleanHeader(body.slotHhmm, 4);
  const timeSlot = cleanHeader(body.timeSlot, 30);
  const readableDate = cleanHeader(body.readableDate || date, 60);
  const timezone = cleanHeader(body.timezone || 'PKT', 64);
  const meetingType = cleanHeader(body.meetingType, 80);
  const companyName = cleanHeader(body.companyName, 120);
  const budgetRange = cleanHeader(body.budgetRange, 80);
  const consultationOptions = Array.isArray(body.consultationOptions)
    ? body.consultationOptions.slice(0, 8).map((o) => cleanHeader(o, 120)).filter(Boolean)
    : [];

  const categoryDetails = {};
  if (body.categoryDetails && typeof body.categoryDetails === 'object' && !Array.isArray(body.categoryDetails)) {
    Object.entries(body.categoryDetails).slice(0, 12).forEach(([k, v]) => {
      const cleanVal = String(v ?? '').trim().slice(0, 600);
      if (cleanVal) categoryDetails[cleanHeader(k, 60)] = cleanVal;
    });
  }

  if (!/^[a-zA-Z0-9_\-]{8,80}$/.test(bookingId) || fullName.length < 2 || !EMAIL_REGEX.test(email) || serviceCategoryTitle.length < 3 || description.length < 10) {
    res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', error: 'Invalid booking details.' });
    return;
  }

  const data = {
    bookingId,
    fullName,
    email,
    serviceCategoryTitle,
    consultationOptions,
    description,
    date,
    slotHhmm,
    timeSlot,
    readableDate,
    timezone,
    meetingType,
    companyName,
    budgetRange,
    categoryDetails
  };

  const customerMail = buildCustomerBookingEmail(data);
  const adminMail = buildAdminBookingEmail(data);
  const ics = buildIcsContent(data);
  const icsAttachment = ics
    ? { filename: `bacha-hussain-booking-${date}.ics`, content: ics, contentType: 'text/calendar; charset=utf-8' }
    : null;

  try {
    if (provider === 'brevo') {
      const { senderEmail } = getBrevoConfig();
      await Promise.all([
        sendViaBrevo({
          toEmail: email,
          toName: fullName,
          replyToEmail: senderEmail,
          replyToName: 'Bacha Hussain',
          subject: customerMail.subject,
          html: customerMail.html,
          text: customerMail.text,
          attachment: icsAttachment
        }),
        sendViaBrevo({
          toEmail: senderEmail,
          toName: 'Bacha Hussain',
          replyToEmail: email,
          replyToName: fullName,
          subject: adminMail.subject,
          html: adminMail.html,
          text: adminMail.text
        })
      ]);
      res.json({ ok: true, provider: 'brevo', customerSent: true });
      return;
    }

    const mailer = getTransporter();
    await Promise.all([
      mailer.transporter.sendMail({
        from: `"Bacha Hussain" <${mailer.user}>`,
        to: email,
        replyTo: mailer.user,
        subject: customerMail.subject,
        text: customerMail.text,
        html: customerMail.html,
        attachments: icsAttachment ? [icsAttachment] : []
      }),
      mailer.transporter.sendMail({
        from: `"Portfolio Booking" <${mailer.user}>`,
        to: mailer.user,
        replyTo: `"${fullName}" <${email}>`,
        subject: adminMail.subject,
        text: adminMail.text,
        html: adminMail.html
      })
    ]);
    res.json({ ok: true, provider: 'gmail_smtp', customerSent: true });
  } catch (error) {
    console.error('Booking email error:', error instanceof Error ? error.message : String(error));
    res.status(502).json({ ok: false, code: 'SMTP_ERROR', error: 'Could not send booking email.' });
  }
});

app.post('/api/send-contact-email', async (req, res) => {
  if (!checkRateLimit(req, res)) return;

  const provider = getActiveProvider();
  if (!provider) {
    res.status(503).json({ ok: false, code: 'SMTP_NOT_CONFIGURED', error: 'Email provider not configured on server.' });
    return;
  }

  const body = req.body || {};
  const fullName = cleanHeader(body.fullName, 120);
  const email = cleanHeader(body.email, 160);
  const subject = cleanHeader(body.subject, 180);
  const message = String(body.message || '').trim().slice(0, 3000);

  if (fullName.length < 2 || !EMAIL_REGEX.test(email) || subject.length < 2 || message.length < 5) {
    res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', error: 'Invalid contact message details.' });
    return;
  }

  const adminMail = buildAdminContactEmail({ fullName, email, subject, message });
  try {
    if (provider === 'brevo') {
      const { senderEmail } = getBrevoConfig();
      await sendViaBrevo({
        toEmail: senderEmail,
        toName: 'Bacha Hussain',
        replyToEmail: email,
        replyToName: fullName,
        subject: adminMail.subject,
        html: adminMail.html,
        text: adminMail.text
      });
      res.json({ ok: true, provider: 'brevo' });
      return;
    }

    const mailer = getTransporter();
    await mailer.transporter.sendMail({
      from: `"${fullName}" <${mailer.user}>`,
      to: mailer.user,
      replyTo: `"${fullName}" <${email}>`,
      subject: adminMail.subject,
      text: adminMail.text,
      html: adminMail.html
    });
    res.json({ ok: true, provider: 'gmail_smtp' });
  } catch (error) {
    console.error('Contact email error:', error instanceof Error ? error.message : String(error));
    res.status(502).json({ ok: false, code: 'SMTP_ERROR', error: 'Could not send contact email.' });
  }
});

app.use(express.static(__dirname));

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
