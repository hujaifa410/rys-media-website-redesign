export const CONSENT_COOKIE = 'rys_cookie_consent'
export const CONSENT_MAX_AGE_DAYS = 180
export const CONSENT_VERSION = 1
export const COOKIE_PREFERENCES_EVENT = 'rys:open-cookie-preferences'

export type ConsentChoice = { analytics: boolean }

export function readConsent(): ConsentChoice | null {
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${CONSENT_COOKIE}=`))
  if (!match) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(match.slice(CONSENT_COOKIE.length + 1)))
    if (parsed?.v !== CONSENT_VERSION || typeof parsed.analytics !== 'boolean') return null
    return { analytics: parsed.analytics }
  } catch {
    return null
  }
}

export function writeConsent(choice: ConsentChoice) {
  const value = encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, analytics: choice.analytics, ts: Date.now() }))
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`
}

export function clearAnalyticsCookies() {
  const hostParts = location.hostname.split('.')
  const domains = ['', location.hostname, hostParts.length > 2 ? `.${hostParts.slice(-2).join('.')}` : `.${location.hostname}`]
  for (const entry of document.cookie.split('; ')) {
    const name = entry.split('=')[0]
    if (name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_gat') {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`
      }
    }
  }
}
