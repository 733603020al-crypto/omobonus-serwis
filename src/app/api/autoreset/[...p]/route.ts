// Прокси клиентской страницы к службе заказов AutoReset (omobonus-autoreset): только белый список маршрутов, Bearer службы остаётся на сервере.
// Адрес и ключ — окружение AUTORESET_SERVICE_URL / AUTORESET_SERVICE_TOKEN; пока не заданы — 503 (рабочий сайт не затрагивается).
export const dynamic = 'force-dynamic'
const ALLOW = new Set(['orders', 'diagnose', 'consent', 'payment', 'status', 'grant', 'redeem', 'allegro-activate'])
const PASS = ['content-type', 'idempotency-key', 'x-order-token']

export async function POST(req: Request, ctx: { params: Promise<{ p: string[] }> }) {
  const { p } = await ctx.params
  const base = process.env.AUTORESET_SERVICE_URL, tok = process.env.AUTORESET_SERVICE_TOKEN
  // Продажи выключены, пока владелец явно не задаст AUTORESET_SALES=on.
  if (process.env.AUTORESET_SALES !== 'on' || !base || !tok) return Response.json({ error: 'service_off' }, { status: 503 })
  const recheck = p.length === 2 && p[0] === 'redeem' && p[1] === 'recheck' // повторная проверка заблокированного принтера
  if (!recheck && (p.length !== 1 || !ALLOW.has(p[0]))) return Response.json({ error: 'not_found' }, { status: 404 })
  const path = p[0] === 'redeem' || p[0] === 'allegro-activate' ? `/api/autoreset/${p.join('/')}` : `/v1/${p[0]}`
  const headers: Record<string, string> = { authorization: `Bearer ${tok}` }
  for (const h of PASS) { const v = req.headers.get(h); if (v) headers[h] = v }
  // Адрес посетителя: x-real-ip выставляет Vercel (присланный посетителем заменяется). Свой x-client-ip посетителя сюда не попадает.
  const ip = req.headers.get('x-real-ip')
  if (ip) headers['x-client-ip'] = ip
  const r = await fetch(base + path, { method: 'POST', headers, body: await req.text(), cache: 'no-store' })
  return new Response(await r.text(), { status: r.status, headers: { 'content-type': r.headers.get('content-type') ?? 'application/json' } })
}
