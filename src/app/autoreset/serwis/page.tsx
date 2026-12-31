// Страница сервисанта: только после входа. Страница AutoReset грузится в ramce в служебном режиме; талон она получает от сервера (/api/autoreset/grant), не из ссылки.
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/staff-auth'
import { staffLang, T } from '@/lib/staff-i18n'
import { Nav } from './nav'

export const dynamic = 'force-dynamic'

export default async function ServicePage() {
  const s = await auth.api.getSession({ headers: await headers() })
  if (!s || s.user.banned) redirect('/autoreset/serwis/sign-in')
  const t = T[await staffLang()]
  return (
    <>
      <Nav panel={t.panel} out={t.out} isAdmin={s.user.role === 'admin'} />
      <iframe src="/service-maket/autoreset.html?service=1" title="AutoReset" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }} />
    </>
  )
}
