import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { staffLang } from '@/lib/staff-i18n'
import { LangSwitch } from './lang-switch'

export const metadata: Metadata = { title: 'AutoReset — serwis', robots: { index: false, follow: false } }

export default async function StaffLayout({ children }: { children: ReactNode }) {
  const lang = await staffLang()
  return (
    <html lang={lang}>
      <body style={{ margin: 0, fontFamily: 'Segoe UI, system-ui, sans-serif', background: '#f3f3f3', color: '#1a1a1a' }}>
        <LangSwitch lang={lang} />
        {children}
      </body>
    </html>
  )
}
