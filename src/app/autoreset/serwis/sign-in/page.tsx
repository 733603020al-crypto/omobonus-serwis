import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/staff-auth'
import { staffLang, T } from '@/lib/staff-i18n'
import { SignInForm } from './form'

export const dynamic = 'force-dynamic'

export default async function SignIn() {
  const s = await auth.api.getSession({ headers: await headers() })
  if (s && !s.user.banned) redirect('/autoreset/serwis')
  const t = T[await staffLang()]
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <SignInForm t={{ signin: t.signin, desc: t.desc, email: t.email, pass: t.pass, go: t.go, bad: t.bad }} />
    </main>
  )
}
