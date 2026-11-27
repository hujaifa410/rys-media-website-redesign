import { NextResponse } from 'next/server'
import { enquiryOptions } from '@/lib/site-data'
import { deliverEnquiry, isEmailConfigured, type Enquiry } from '@/lib/contact-mailer'
import { checkRateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const emailPattern = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/
const MIN_FILL_MS = 2500

function clean(value: unknown, max: number, multiline = false) {
  let text = typeof value === 'string' ? value : ''
  text = text.normalize('NFKC').replace(/\r\n?/g, '\n')
  text = multiline
    ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : text.replace(/[\u0000-\u001F\u007F]/g, ' ')
  return text.replace(/[\u202A-\u202E\u2066-\u2069]/g, '').trim().slice(0, max)
}

// The right-most X-Forwarded-For entry is the one appended by the hosting proxy; earlier entries can be forged by the visitor.
function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  const proxied = forwarded?.split(',').map((part) => part.trim()).filter(Boolean).pop()
  return proxied || request.headers.get('x-real-ip') || 'unknown'
}

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
    return new URL(origin).host === host
  } catch {
    return false
  }
}

const json = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403)

  const limit = checkRateLimit(clientIp(request))
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds), 'Cache-Control': 'no-store' } },
    )
  }

  let body: Record<string, unknown>
  try {
    const parsed = await request.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad body')
    body = parsed as Record<string, unknown>
  } catch {
    return json({ error: 'invalid' }, 400)
  }

  // Honeypot and too-fast submissions are bots: pretend success, send nothing.
  const startedAt = Number(body.startedAt)
  const tooFast = Number.isFinite(startedAt) && Date.now() - startedAt < MIN_FILL_MS
  if (clean(body.website, 200) || tooFast) return json({ ok: true })

  const interest = clean(body.interest, 100)
  const enquiry: Enquiry = {
    name: clean(body.name, 100),
    company: clean(body.company, 100),
    email: clean(body.email, 150),
    phone: clean(body.phone, 30),
    category: enquiryOptions.includes(interest) ? interest : 'Not specified',
    message: clean(body.message, 2000, true),
  }

  const linkCount = (enquiry.message.match(/https?:\/\/|www\./gi) || []).length
  const valid =
    enquiry.name.length > 0 &&
    emailPattern.test(enquiry.email) &&
    enquiry.message.length > 0 &&
    body.consent === 'yes' &&
    linkCount <= 2 &&
    (!enquiry.phone || /^[0-9+()\-\s.]{5,30}$/.test(enquiry.phone))
  if (!valid) return json({ error: 'invalid' }, 400)

  if (!isEmailConfigured()) {
    console.error('[contact] Email delivery is not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS, plus CONTACT_FROM_EMAIL.')
    return json({ error: 'delivery_failed' }, 503)
  }

  try {
    await deliverEnquiry(enquiry)
    return json({ ok: true })
  } catch (error) {
    console.error('[contact] Email delivery failed:', error instanceof Error ? error.message : 'unknown error')
    return json({ error: 'delivery_failed' }, 502)
  }
}
