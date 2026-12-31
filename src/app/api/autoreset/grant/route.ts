// Выдача талона сервисанта (Ed25519) — только вошедшему и не заблокированному сотруднику.
// Формат и подпись как в omobonus-autoreset/src/access.ts и auth-lab/ba; ключ — файл AUTORESET_GRANT_KEY (на локальной проверке лабораторная пара).
import { headers } from 'next/headers'
import { createPrivateKey, randomBytes, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { auth } from '@/lib/staff-auth'

export const dynamic = 'force-dynamic'
const b64 = (b: Buffer) => b.toString('base64url')

export async function POST() {
  const s = await auth.api.getSession({ headers: await headers() })
  if (!s || s.user.banned) return Response.json({ error: 'auth' }, { status: 401 })
  const keyFile = process.env.AUTORESET_GRANT_KEY
  if (!keyFile) return Response.json({ error: 'grant_off' }, { status: 503 })
  const now = Date.now()
  const g = { v: 1, mode: 'service', sub: `staff:${s.user.email}`, iat: now, exp: now + 3600_000, nonce: randomBytes(8).toString('hex') }
  const body = b64(Buffer.from(JSON.stringify(g)))
  const sig = b64(sign(null, Buffer.from(body), createPrivateKey(readFileSync(keyFile, 'utf8'))))
  return Response.json({ token: `${body}.${sig}` })
}
