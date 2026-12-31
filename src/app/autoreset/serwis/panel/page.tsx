// Панель сотрудников: только администратор (проверка на сервере; клиентские вызовы admin-API проверяет Better Auth).
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/staff-auth'
import { staffLang, T } from '@/lib/staff-i18n'
import { Panel } from './panel'

export const dynamic = 'force-dynamic'

export default async function PanelPage() {
  const s = await auth.api.getSession({ headers: await headers() })
  if (!s || s.user.banned) redirect('/autoreset/serwis/sign-in')
  if (s.user.role !== 'admin') redirect('/autoreset/serwis')
  return <Panel t={T[await staffLang()]} />
}
