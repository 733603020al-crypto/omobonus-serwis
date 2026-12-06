// Общее правило Omobonus: тест удаляет созданные им временные папки (mkdtemp) — при выходе, а после аварии (kill) — при следующем запуске.
// Трогает только пути, которые вернул mkdtemp в процессах-тестах; чужие файлы в Temp не затрагиваются.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { syncBuiltinESMExports } from 'node:module'

const reg = path.join(os.tmpdir(), 'omo-test-owned'), mine = path.join(reg, `${process.pid}-${Date.now()}.json`), made = []
// true — папки уже нет; иначе запись в реестре остаётся и следующий запуск повторит попытку
const rm = (p) => { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 3 }) } catch { /* занято */ } return !fs.existsSync(p) }
const alive = (pid) => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
const put = (file, list) => { const tmp = `${file}.${process.pid}.tmp`; fs.writeFileSync(tmp, JSON.stringify(list)); fs.renameSync(tmp, file) } // атомарно: авария не оставит обрезанный файл
const save = () => put(mine, made)

try { // уборка за завершёнными аварийно процессами
  fs.mkdirSync(reg, { recursive: true })
  for (const f of fs.readdirSync(reg)) {
    const file = path.join(reg, f), pid = Number(/^(\d+)-\d+\.json$/.exec(f)?.[1]) // имя: <pid>-<время>.json, чтобы переиспользованный pid не затирал чужую запись
    if (!pid || alive(pid)) continue
    let list
    try { list = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { if (Date.now() - fs.statSync(file).mtimeMs > 864e5) rm(file); continue /* битую запись не теряем сразу */ }
    if (!Array.isArray(list)) continue
    const left = list.filter((p) => typeof p !== 'string' || !rm(p))
    if (!left.length) rm(file); else if (left.length < list.length) try { put(file, left) } catch { /* остаток прежний — запись жива */ }
  }
} catch { /* без реестра работает только очистка при выходе */ }

const orig = fs.mkdtempSync
fs.mkdtempSync = (...a) => {
  const enc = typeof a[1] === 'string' ? a[1] : a[1]?.encoding // создаём всегда в utf8: в реестр нужен настоящий путь, а вызывающему вернём в его кодировке
  const p = orig(a[0], { ...(typeof a[1] === 'object' ? a[1] : {}), encoding: 'utf8' }); made.push(path.resolve(p)) // относительный prefix → абсолютный путь, иначе очистка из другой папки ударит по чужому
  try { save() } catch { /* см. выше */ }
  return !enc || enc === 'utf8' || enc === 'utf-8' ? p : enc === 'buffer' ? Buffer.from(p) : Buffer.from(p).toString(enc)
}
syncBuiltinESMExports() // чтобы `import { mkdtempSync } from 'node:fs'` тоже видел обёртку
process.on('exit', () => { const left = made.filter((p) => !rm(p)); if (left.length) { made.length = 0; made.push(...left); try { save() } catch {} } else rm(mine) })
