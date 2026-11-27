'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'
import {
  clearAnalyticsCookies,
  COOKIE_PREFERENCES_EVENT,
  readConsent,
  writeConsent,
  type ConsentChoice,
} from '@/lib/consent'

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

type View = 'hidden' | 'banner' | 'preferences'

export function CookieConsent() {
  const [consent, setConsent] = useState<ConsentChoice | null>(null)
  const [view, setView] = useState<View>('hidden')
  const [analyticsDraft, setAnalyticsDraft] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const stored = readConsent()
    setConsent(stored)
    setAnalyticsDraft(stored?.analytics ?? false)
    setView(stored ? 'hidden' : 'banner')
  }, [])

  useEffect(() => {
    const open = () => {
      returnFocusRef.current = document.activeElement as HTMLElement | null
      setAnalyticsDraft(readConsent()?.analytics ?? false)
      setView('preferences')
    }
    addEventListener(COOKIE_PREFERENCES_EVENT, open)
    return () => removeEventListener(COOKIE_PREFERENCES_EVENT, open)
  }, [])

  useEffect(() => {
    if (view === 'preferences') headingRef.current?.focus()
  }, [view])

  useEffect(() => {
    if (view !== 'preferences') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && consent) close()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  function close() {
    setView('hidden')
    returnFocusRef.current?.focus()
  }

  function save(choice: ConsentChoice) {
    writeConsent(choice)
    if (!choice.analytics) clearAnalyticsCookies()
    setConsent(choice)
    setAnalyticsDraft(choice.analytics)
    close()
  }

  return (
    <>
      {consent?.analytics && GA_ID && <AnalyticsLoader id={GA_ID} />}

      {view === 'banner' && (
        <section className="cookie-banner" role="region" aria-labelledby="cookie-banner-title">
          <div className="cookie-banner-text">
            <h2 id="cookie-banner-title">Cookies on this website</h2>
            <p>
              We use a small number of strictly necessary cookies to remember your choices. We would only use optional analytics cookies with your consent. See our{' '}
              <Link href="/cookie-policy">Cookie Policy</Link>.
            </p>
          </div>
          <div className="cookie-actions">
            <button type="button" className="cookie-btn" onClick={() => save({ analytics: true })}>Accept All</button>
            <button type="button" className="cookie-btn" onClick={() => save({ analytics: false })}>Reject Non-Essential</button>
            <button type="button" className="cookie-btn cookie-btn-quiet" onClick={() => { returnFocusRef.current = null; setView('preferences') }}>Manage Preferences</button>
          </div>
        </section>
      )}

      {view === 'preferences' && (
        <div className="cookie-overlay">
          <div className="cookie-dialog" role="dialog" aria-modal="true" aria-labelledby="cookie-dialog-title">
            <h2 id="cookie-dialog-title" ref={headingRef} tabIndex={-1}>Cookie preferences</h2>
            <p>Choose which cookies you allow. You can change or withdraw your choice at any time using &ldquo;Cookie Preferences&rdquo; in the footer.</p>

            <div className="cookie-category">
              <div>
                <h3>Strictly necessary</h3>
                <p>Stores your cookie choice so we do not ask again on every visit. These cannot be switched off.</p>
              </div>
              <label className="cookie-switch">
                <input type="checkbox" checked disabled aria-label="Strictly necessary cookies, always on" />
                <span aria-hidden="true">Always on</span>
              </label>
            </div>

            <div className="cookie-category">
              <div>
                <h3>Analytics</h3>
                <p>Helps us understand how the website is used so we can improve it. Not used unless you agree.</p>
              </div>
              <label className="cookie-switch">
                <input type="checkbox" checked={analyticsDraft} onChange={(event) => setAnalyticsDraft(event.target.checked)} aria-label="Analytics cookies" />
                <span aria-hidden="true">{analyticsDraft ? 'On' : 'Off'}</span>
              </label>
            </div>

            <div className="cookie-actions">
              <button type="button" className="cookie-btn" onClick={() => save({ analytics: analyticsDraft })}>Save preferences</button>
              <button type="button" className="cookie-btn" onClick={() => save({ analytics: true })}>Accept All</button>
              <button type="button" className="cookie-btn" onClick={() => save({ analytics: false })}>Reject Non-Essential</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function AnalyticsLoader({ id }: { id: string }) {
  useEffect(() => {
    const flag = `ga-disable-${id}` as const
    ;(window as unknown as Record<string, unknown>)[flag] = false
    return () => {
      ;(window as unknown as Record<string, unknown>)[flag] = true
    }
  }, [id])

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}</Script>
    </>
  )
}
