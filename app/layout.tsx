import type { Metadata, Viewport } from 'next'
import { Manrope, DM_Serif_Display } from 'next/font/google'
import { SiteFooter, SiteHeader } from '@/components/site-shell'
import { SiteMotion } from '@/components/site-motion'
import { CookieConsent } from '@/components/cookie-consent'
import { company, contact } from '@/lib/site-data'
import './globals.css'

const manrope = Manrope({ subsets: ['latin'], variable: '--font-sans' })
const serif = DM_Serif_Display({ weight: '400', subsets: ['latin'], variable: '--font-serif' })
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rys-media.com'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'RYS MEDIA | Independent Business Advisory', template: '%s | RYS MEDIA' },
  description: 'Independent business advisory expertise for established owner-managed businesses across the UK, from our base in Bolton.',
  alternates: { canonical: './' },
  openGraph: { type: 'website', locale: 'en_GB', siteName: 'RYS MEDIA' },
  twitter: { card: 'summary_large_image' },
}
export const viewport: Viewport = { themeColor: '#071F34', colorScheme: 'light', width: 'device-width', initialScale: 1 }

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: company.tradingName,
  legalName: company.legalName,
  url: siteUrl,
  email: contact.email,
  identifier: { '@type': 'PropertyValue', propertyID: 'Companies House registration number', value: company.number },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Signature House, 63-79 Blackburn Road',
    addressLocality: 'Bolton',
    postalCode: 'BL1 8DW',
    addressCountry: 'GB',
  },
  areaServed: 'GB',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${serif.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }} />
        <SiteMotion />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <CookieConsent />
      </body>
    </html>
  )
}
