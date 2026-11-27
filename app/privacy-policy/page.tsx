import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/editorial'
import { company, contact } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How RYS Media Ltd collects, uses and protects personal information submitted through the RYS MEDIA website.',
}

export default function Privacy() {
  return (
    <>
      <PageHero eyebrow="LEGAL" title="Privacy Policy" />
      <section className="section white">
        <div className="shell legal prose">
          <div className="notice"><strong>Important:</strong> This policy should be reviewed by a qualified legal adviser, and the retention periods and ICO registration details confirmed by {company.legalName}, before it is relied upon.</div>
          <p className="lead">{company.legalName} (trading as {company.tradingName}) respects your privacy and is committed to protecting your personal data.</p>
          <p>Last updated: 27 November 2026.</p>

          <h2>Who we are</h2>
          <p>{company.legalName} is the controller of the personal data described in this policy. We are {company.registration.toLowerCase()} under company registration number {company.number}. Our address is {contact.addressInline}. You can contact us about privacy at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>

          <h2>Information we collect</h2>
          <p>When you use our enquiry form we collect the information you choose to give us: your name, company name (optional), email address, telephone number (optional), the service you are interested in (optional) and the content of your message. We also record that you ticked the consent box when you submitted the form.</p>
          <p>If you email us directly we keep the correspondence. Our hosting provider may automatically process technical information such as IP address and browser type in server logs for security and reliability. We do not use advertising or tracking cookies; see our <Link href="/cookie-policy">Cookie Policy</Link>.</p>

          <h2>How and why we use your information</h2>
          <ul>
            <li><strong>To respond to your enquiry</strong> and to provide information you request. Our lawful basis is our legitimate interest in responding to business enquiries and, where you contact us ahead of entering into a contract, steps taken at your request.</li>
            <li><strong>To protect the website and our systems</strong>, including preventing spam and abuse. Our lawful basis is our legitimate interest in keeping our services secure.</li>
            <li><strong>To meet legal and regulatory obligations</strong> where they apply to us.</li>
            <li><strong>Optional analytics</strong> only if you consent through our cookie preferences.</li>
          </ul>
          <p>We do not sell your personal data and we do not use it for automated decision-making. We will only send you marketing if you have asked us to or where the law otherwise permits, and you can opt out at any time.</p>

          <h2>Who we share your information with</h2>
          <p>Enquiries are delivered to our team by email. We use service providers to host this website and to deliver email, and they process data on our behalf under appropriate contractual terms. We may also share information with professional advisers, or where required by law or to protect our legal rights. If a provider processes data outside the UK, we rely on appropriate safeguards such as UK adequacy regulations or the UK International Data Transfer Agreement or Addendum.</p>

          <h2>How long we keep your information</h2>
          <p>We keep enquiry information only for as long as needed to respond to you, to manage any resulting professional relationship, and for a reasonable period afterwards to deal with follow-up questions or to meet legal, accounting or regulatory requirements. When it is no longer needed we delete it or anonymise it.</p>

          <h2>Your rights</h2>
          <p>Under UK data protection law you have the right to access your personal data, have it corrected or erased, restrict or object to our processing, and request portability of data you have provided to us. Where we rely on consent you may withdraw it at any time. To exercise any right, email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
          <p>If you are unhappy with how we handle your data you have the right to complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk/make-a-complaint/" rel="noopener noreferrer" target="_blank">ico.org.uk</a>. We would appreciate the chance to resolve your concern first.</p>

          <h2>Security</h2>
          <p>We use reasonable technical and organisational measures to protect personal data, including encrypted connections (HTTPS) and restricted access to enquiries. No online transmission is completely secure, so please avoid including sensitive information in the enquiry form.</p>

          <h2>Changes to this policy</h2>
          <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
        </div>
      </section>
    </>
  )
}
