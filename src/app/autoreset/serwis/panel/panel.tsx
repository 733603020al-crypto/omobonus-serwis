'use client'
import { useCallback, useEffect, useState } from 'react'
import { authClient } from '@/lib/staff-client'
import type { T } from '@/lib/staff-i18n'

type U = { id: string; email: string; name: string; role?: string | null; banned?: boolean | null }
type Tx = (typeof T)['uk' | 'pl']

export function Panel({ t }: { t: Tx }) {
  const [users, setUsers] = useState<U[]>([])
  const [msg, setMsg] = useState('')
  const [f, setF] = useState({ email: '', name: '', password: '' })
  const [pw, setPw] = useState<Record<string, string>>({})
  const load = useCallback(async () => {
    const r = await authClient.admin.listUsers({ query: { limit: 100 } })
    if (r.error) setMsg(t.noadm); else setUsers((r.data?.users ?? []) as U[])
  }, [t])
  useEffect(() => { void load() }, [load])
  const run = async (p: Promise<{ error?: { message?: string } | null }>, ok: string) => { const r = await p; setMsg(r.error ? (r.error.message ?? t.err) : ok); await load() }
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>
      <h1 style={{ fontSize: 20 }}><a href="/autoreset/serwis" style={{ fontSize: 13, marginRight: 10 }}>{t.back}</a>{t.title}</h1>
      <form style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' }} onSubmit={async (e) => { e.preventDefault(); await run(authClient.admin.createUser({ email: f.email, name: f.name, password: f.password, role: 'user' }), t.added); setF({ email: '', name: '', password: '' }) }}>
        <label>{t.email}<br /><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>{t.name}<br /><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label>{t.pass10}<br /><input type="password" required minLength={10} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        <button type="submit">{t.add}</button>
      </form>
      <p role="status" style={{ fontSize: 13 }}>{msg}</p>
      {users.map((u) => (
        <div key={u.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', padding: '6px 0', borderTop: '1px solid #8883' }}>
          <span style={{ flex: 1 }}>{u.email} · {u.role === 'admin' ? t.admin : t.staff} · {u.banned ? t.banned : t.active}</span>
          <input type="password" aria-label={t.newpass} placeholder={t.newpass} value={pw[u.id] ?? ''} onChange={(e) => setPw({ ...pw, [u.id]: e.target.value })} />
          <button disabled={(pw[u.id] ?? '').length < 10} onClick={async () => { await run(authClient.admin.setUserPassword({ userId: u.id, newPassword: pw[u.id] }), t.pwdone); setPw({ ...pw, [u.id]: '' }) }}>{t.chpass}</button>
          <button onClick={() => run(u.banned ? authClient.admin.unbanUser({ userId: u.id }) : authClient.admin.banUser({ userId: u.id }), u.banned ? t.ondone : t.offdone)}>{u.banned ? t.on : t.off}</button>
        </div>
      ))}
    </main>
  )
}
