'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { contact, enquiryOptions } from '@/lib/site-data'

type State = 'idle' | 'sending' | 'sent' | 'error' | 'invalid' | 'limited'

export function ContactForm() {
  const [state, setState] = useState<State>('idle')
  const openedAt = useRef(Date.now())

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formElement = e.currentTarget
    setState('sending')
    const payload = { ...Object.fromEntries(new FormData(formElement)), startedAt: openedAt.current }
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.status === 429) return setState('limited')
      if (res.status === 400) return setState('invalid')
      if (!res.ok) return setState('error')
      const result = await res.json().catch(() => null)
      if (!result?.ok) return setState('error')
      setState('sent')
      formElement.reset()
      openedAt.current = Date.now()
    } catch {
      setState('error')
    }
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field"><label htmlFor="name">Name *</label><input id="name" name="name" required autoComplete="name" maxLength={100} /></div>
      <div className="field"><label htmlFor="company">Company</label><input id="company" name="company" autoComplete="organization" maxLength={100} /></div>
      <div className="field"><label htmlFor="email">Email *</label><input id="email" name="email" type="email" required autoComplete="email" maxLength={150} /></div>
      <div className="field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} /></div>
      <div className="field full">
        <label htmlFor="interest">I&apos;m interested in</label>
        <select id="interest" name="interest" defaultValue="">
          <option value="">Select a service</option>
          {enquiryOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
      </div>
      <div className="field full"><label htmlFor="message">How can we help? *</label><textarea id="message" name="message" required maxLength={2000} /></div>
      <label className="check field full">
        <input name="consent" type="checkbox" required value="yes" />
        <span>I consent to RYS MEDIA using the information provided to respond to my enquiry. See our <Link href="/privacy-policy">privacy policy</Link>.</span>
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <button className="submit field full" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send Enquiry'}</button>
      <div aria-live="polite">
        {state === 'sent' && <p className="form-message" role="status" style={{ color: '#256043' }}>Thank you. Your enquiry has been sent and a member of our team will respond as soon as possible.</p>}
        {state === 'invalid' && <p className="form-message" role="alert">Please check your details and try again. Name, a valid email address and a message are required.</p>}
        {state === 'limited' && <p className="form-message" role="alert">You have sent several enquiries in a short time. Please wait a few minutes or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>}
        {state === 'error' && <p className="form-message" role="alert">We couldn&apos;t send your message just now. Please try again shortly or email us directly at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>}
      </div>
    </form>
  )
}
