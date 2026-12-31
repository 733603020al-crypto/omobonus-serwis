// Сервисный раздел AutoReset: вход, noindex, sitemap/robots, язык по умолчанию, талон только после входа.
// Запуск: node tests/staff-auth.mjs  (поднимает скрытый next dev на :3991 с временной базой и одноразовой парой ключей)
import '../scripts/tmp-cleanup.mjs' // сам удаляет папки mkdtemp при выходе
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto'

const root = path.resolve(import.meta.dirname, '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'staff-auth-'))
// без заданных ключей — одноразовая пара во временной папке (лабораторные файлы не нужны)
let priv = process.env.AUTORESET_GRANT_KEY, pub = process.env.LAB_GRANT_PUB
if (!priv || !pub) {
  const k = generateKeyPairSync('ed25519', { privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } })
  priv = path.join(tmp, 'grant.key'); pub = path.join(tmp, 'grant.pub')
  fs.writeFileSync(priv, k.privateKey); fs.writeFileSync(pub, k.publicKey)
}
const port = 3991, B = `http://localhost:${port}`, PW = 'T' + Math.random().toString(36).slice(2) + 'x9!Qz' // случайный одноразовый, не печатается
const env = { ...process.env, STAFF_DB: path.join(tmp, 'staff.db'), AUTORESET_GRANT_KEY: priv, BETTER_AUTH_URL: B, STAFF_SEED_PASSWORD: PW, NODE_ENV: 'development' }
let fails = 0
const ok = (n, c, d = '') => { if (!c) fails++; console.log(c ? 'OK  ' : 'FAIL', n, c ? '' : d) }
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

// статические проверки
const robots = read('public/robots.txt')
ok('sitemap.ts без служебного раздела', !/autoreset/i.test(read('src/app/sitemap.ts')))
ok('robots: Disallow /autoreset/serwis, /autoreset не закрыт', /^Disallow: \/autoreset\/serwis$/m.test(robots) && !/^Disallow: \/autoreset\/?$/m.test(robots))
ok('html: талон не из hash', !/async function runServ[^\n]*location\.hash/.test(read('public/service-maket/autoreset.html')) && /async function runServ/.test(read('public/service-maket/autoreset.html')))

const seed = spawnSync(process.execPath, ['scripts/staff-seed.mjs', 'admin@test.local', 'Admin', 'admin'], { cwd: root, env, windowsHide: true, encoding: 'utf8' })
ok('seed администратора', seed.status === 0, seed.stderr)

const srv = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(port)], { cwd: root, env, windowsHide: true, stdio: 'ignore' })
const stop = () => { try { spawnSync('taskkill', ['/PID', String(srv.pid), '/T', '/F'], { windowsHide: true }) } catch { /* уже завершён */ } }
process.on('exit', stop)
try {
  for (let i = 0; i < 90; i++) { try { if ((await fetch(B + '/api/auth/ok')).ok) break } catch { /* ждём запуск */ } await new Promise((r) => setTimeout(r, 1000)) }
  const get = (p, h = {}) => fetch(B + p, { redirect: 'manual', headers: h })
  for (const p of ['/autoreset/serwis', '/autoreset/serwis/panel']) {
    const r = await get(p)
    ok(`без входа ${p} -> редирект на вход`, r.status >= 300 && r.status < 400 && /\/autoreset\/serwis\/sign-in$/.test(r.headers.get('location') ?? ''), String(r.status))
    ok(`${p} X-Robots-Tag noindex`, /noindex/.test(r.headers.get('x-robots-tag') ?? ''))
  }
  const si = await get('/autoreset/serwis/sign-in'), html = await si.text()
  ok('вход: 200, noindex (заголовок и meta)', si.status === 200 && /noindex/.test(si.headers.get('x-robots-tag') ?? '') && /<meta name="robots" content="noindex/.test(html))
  ok('язык по умолчанию — украинский', /<html lang="uk"/.test(html) && html.includes('Вхід для працівників'))
  ok('польский по cookie', (await (await get('/autoreset/serwis/sign-in', { Cookie: 'ar_lang=pl' })).text()).includes('Logowanie dla pracowników'))
  ok('русского нет (cookie ru -> uk)', /<html lang="uk"/.test(await (await get('/autoreset/serwis/sign-in', { Cookie: 'ar_lang=ru' })).text()))
  ok('талон без входа: 401', (await fetch(B + '/api/autoreset/grant', { method: 'POST' })).status === 401)
  ok('sitemap.xml без служебных адресов', !/autoreset/.test(await (await get('/sitemap.xml')).text()))
  const H = { Origin: B, 'Content-Type': 'application/json' }
  const bad = await fetch(B + '/api/auth/sign-in/email', { method: 'POST', headers: H, body: JSON.stringify({ email: 'admin@test.local', password: 'wrong-wrong-1' }) })
  ok('неверный пароль отклонён', bad.status >= 400)
  const su = await fetch(B + '/api/auth/sign-up/email', { method: 'POST', headers: H, body: JSON.stringify({ email: 'x@test.local', password: PW, name: 'x' }) })
  ok('публичной регистрации нет', su.status >= 400)
  const li = await fetch(B + '/api/auth/sign-in/email', { method: 'POST', headers: H, body: JSON.stringify({ email: 'admin@test.local', password: PW }) })
  const ck = li.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
  ok('вход выполняется', li.status === 200 && ck.length > 0)
  const page = await get('/autoreset/serwis', { Cookie: ck })
  ok('после входа страница сервисанта 200 с рамкой service=1', page.status === 200 && (await page.text()).includes('autoreset.html?service=1'))
  ok('панель админу доступна', (await get('/autoreset/serwis/panel', { Cookie: ck })).status === 200)
  const g = await fetch(B + '/api/autoreset/grant', { method: 'POST', headers: { Cookie: ck } })
  const { token } = await g.json(), [body, sig] = (token ?? '').split('.')
  const claims = body ? JSON.parse(Buffer.from(body, 'base64url').toString()) : {}
  ok('талон подписан (Ed25519), mode=service, не более 1 ч', g.status === 200 && verify(null, Buffer.from(body), createPublicKey(fs.readFileSync(pub, 'utf8')), Buffer.from(sig, 'base64url')) && claims.mode === 'service' && claims.exp - claims.iat <= 3600_000)
} finally { stop() }
console.log(fails ? `FAILED ${fails}` : 'ALL OK')
process.exit(fails ? 1 : 0)
