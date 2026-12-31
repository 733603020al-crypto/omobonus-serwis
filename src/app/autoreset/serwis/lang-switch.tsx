'use client'
import { useRouter } from 'next/navigation'

export function LangSwitch({ lang }: { lang: 'uk' | 'pl' }) {
  const router = useRouter()
  const set = (l: string) => { document.cookie = `ar_lang=${l};path=/autoreset/serwis;max-age=31536000;samesite=lax`; router.refresh() }
  return (
    <div style={{ position: 'fixed', top: 6, right: 8, zIndex: 10, display: 'flex', gap: 4, fontSize: 13 }}>
      {(['uk', 'pl'] as const).map((l) => (
        <button key={l} onClick={() => set(l)} aria-pressed={l === lang} style={{ padding: '2px 8px', border: '1px solid #8886', borderRadius: 4, background: l === lang ? '#0067c0' : '#fff', color: l === lang ? '#fff' : '#1a1a1a', cursor: 'pointer' }}>{l.toUpperCase()}</button>
      ))}
    </div>
  )
}
