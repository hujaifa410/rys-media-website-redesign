import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/editorial'
import { CookiePreferencesButton } from '@/components/cookie-preferences-button'
import { company, contact } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'The cookies used on the RYS MEDIA website, why we use them and how to manage your preferences.',
}

export default function CookiePolicy() {
  return (
    <>
      <PageHero eyebrow="LEGAL" title="Cookie Policy" />
      <section className="section white">
        <div className="shell legal prose">
          <p className="lead">This policy explains what cookies are used on the {company.tradingName} website and how you can control them.</p>
          <p>Last updated: 27 November 2026.</p>

          <h2>What are cookies?</h2>
          <p>Cookies are small text files placed on your device by a website. Some are essential for a site to work as you expect; others, such as analytics cookies, are optional and are only used with your permission.</p>

          <h2>Cookies we use</h2>
          <div className="cookie-table-wrap">
            <table className="cookie-table">
              <thead><tr><th>Name</th><th>Category</th><th>Purpose</th><th>Duration</th></tr></thead>
              <tbody>
                <tr><td><code>rys_cookie_consent</code></td><td>Strictly necessary</td><td>Remembers your cookie choices so we do not ask you again on every visit. First-party; set only when you make a choice.</td><td>180 days</td></tr>
              </tbody>
            </table>
          </div>
          <p>Strictly necessary cookies do not require consent. At the time of writing this website does not set any analytics, advertising or social media tracking cookies. Fonts are served from our own website rather than from a third party.</p>

          <h2>Optional cookies</h2>
          <p>Our cookie preferences include an Analytics category. It is switched off by default and nothing in it is loaded unless you agree. If we introduce an analytics service we will list its cookies in the table above and update this policy before it is enabled.</p>

          <h2>Managing your preferences</h2>
          <p>You can accept, reject or customise optional cookies at any time, and withdrawing consent is as easy as giving it.</p>
          <p><CookiePreferencesButton /></p>
          <p>You can also delete or block cookies in your browser settings, although parts of any website may not work as intended if you block strictly necessary cookies.</p>

          <h2>More information</h2>
          <p>See our <Link href="/privacy-policy">Privacy Policy</Link> for how we handle personal data, or contact us at <a href={`mailto:${contact.email}`}>{contact.email}</a>. {company.legalName}, {contact.addressInline}.</p>
        </div>
      </section>
    </>
  )
}
