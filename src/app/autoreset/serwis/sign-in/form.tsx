'use client'
import { useState } from 'react'
import { authClient } from '@/lib/staff-client'

export function SignInForm({ t }: { t: Record<'signin' | 'desc' | 'email' | 'pass' | 'go' | 'bad', string> }) {
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  return (
    <form style={{ width: 340, background: '#fbfbfb', border: '1px solid #8883', borderRadius: 8, padding: 20, display: 'grid', gap: 10 }}
      onSubmit={async (e) => { e.preventDefault(); const r = await authClient.signIn.email(f); if (r.error) setErr(t.bad); else location.href = '/autoreset/serwis' }}>
      <h1 style={{ fontSize: 20, margin: 0 }}>{t.signin}</h1>
      <p style={{ fontSize: 13, margin: 0 }}>{t.desc}</p>
      <label>{t.email}<input type="email" required autoComplete="username" style={{ width: '100%' }} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>{t.pass}<input type="password" required autoComplete="current-password" style={{ width: '100%' }} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <button type="submit">{t.go}</button>
      <p role="alert" style={{ color: '#b3261e', fontSize: 13, margin: 0 }}>{err}</p>
    </form>
  )
}
