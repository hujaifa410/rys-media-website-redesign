'use client'

import { COOKIE_PREFERENCES_EVENT } from '@/lib/consent'

export function CookiePreferencesButton() {
  return (
    <button type="button" className="submit" onClick={() => window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT))}>
      Change cookie preferences
    </button>
  )
}
