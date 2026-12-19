'use client'
import { authClient } from '@/lib/staff-client'

export function Nav({ panel, out, isAdmin }: { panel: string; out: string; isAdmin: boolean }) {
  return (
    <nav style={{ position: 'fixed', top: 6, left: 8, zIndex: 10, fontSize: 13, display: 'flex', gap: 10 }}>
      {isAdmin && <a href="/autoreset/serwis/panel">{panel}</a>}
      <button style={{ fontSize: 13 }} onClick={async () => { await authClient.signOut(); location.href = '/autoreset/serwis/sign-in' }}>{out}</button>
    </nav>
  )
}
