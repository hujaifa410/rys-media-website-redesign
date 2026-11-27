import { randomUUID } from 'node:crypto'
import nodemailer from 'nodemailer'

export type Enquiry = {
  name: string
  company: string
  email: string
  phone: string
  category: string
  message: string
}

const DEFAULT_RECIPIENT = 'info@rys-media.com'

const recipient = () => process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_RECIPIENT
const sender = () => process.env.CONTACT_FROM_EMAIL?.trim() || ''
const hasResend = () => Boolean(process.env.RESEND_API_KEY)
const hasSmtp = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

export function isEmailConfigured() {
  return Boolean(sender()) && (hasResend() || hasSmtp())
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function buildMessage(enquiry: Enquiry) {
  const subject = `Website enquiry: ${enquiry.category} - ${enquiry.name}`.replace(/\s+/g, ' ').slice(0, 150)
  const rows: [string, string][] = [
    ['Name', enquiry.name],
    ['Company', enquiry.company || 'Not provided'],
    ['Email', enquiry.email],
    ['Phone', enquiry.phone || 'Not provided'],
    ['Enquiry category', enquiry.category],
  ]

  const text = [...rows.map(([label, value]) => `${label}: ${value}`), '', 'Message:', enquiry.message, '', 'Sent from the rys-media.com contact form. Reply to this email to respond to the enquirer.'].join('\n')

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0c2f4a;max-width:640px">
<h2 style="margin:0 0 16px">New website enquiry</h2>
<table style="border-collapse:collapse;width:100%">${rows
    .map(([label, value]) => `<tr><td style="padding:6px 12px 6px 0;color:#526170;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`)
    .join('')}</table>
<h3 style="margin:20px 0 8px">Message</h3>
<p style="white-space:pre-wrap;line-height:1.6;margin:0">${escapeHtml(enquiry.message)}</p>
<p style="color:#526170;font-size:12px;margin-top:24px">Sent from the rys-media.com contact form. Reply to this email to respond to the enquirer.</p>
</div>`

  return { subject, text, html }
}

async function sendWithResend(enquiry: Enquiry) {
  const { subject, text, html } = buildMessage(enquiry)
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': randomUUID(),
    },
    body: JSON.stringify({
      from: sender().includes('<') ? sender() : `RYS MEDIA Website <${sender()}>`,
      to: [recipient()],
      reply_to: enquiry.email,
      subject,
      text,
      html,
    }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Resend responded with status ${response.status}`)
}

async function sendWithSmtp(enquiry: Enquiry) {
  const port = Number(process.env.SMTP_PORT) || 465
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  })
  const { subject, text, html } = buildMessage(enquiry)
  const info = await transporter.sendMail({
    from: { name: 'RYS MEDIA Website', address: sender() },
    to: recipient(),
    replyTo: { name: enquiry.name.replace(/["<>]/g, ''), address: enquiry.email },
    subject,
    text,
    html,
  })
  if (!info.accepted?.length) throw new Error('SMTP server did not accept the recipient')
}

export async function deliverEnquiry(enquiry: Enquiry) {
  if (hasResend()) return sendWithResend(enquiry)
  return sendWithSmtp(enquiry)
}
