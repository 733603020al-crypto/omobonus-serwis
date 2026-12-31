// Создаёт сотрудника напрямую в базе (регистрации нет). Пароль — только из окружения STAFF_SEED_PASSWORD, не из аргументов.
// Использование: STAFF_SEED_PASSWORD=... node scripts/staff-seed.mjs email "Имя" admin|user   (база: STAFF_DB)
import { getMigrations } from 'better-auth/db/migration'
import { auth } from '../src/lib/staff-auth.ts'
const [email, name, role = 'user'] = process.argv.slice(2)
const pw = process.env.STAFF_SEED_PASSWORD ?? ''
await (await getMigrations(auth.options)).runMigrations() // создаёт таблицы при первом запуске
const ctx = await auth.$context
if (!email || !name || pw.length < ctx.password.config.minPasswordLength) { console.error('Нужны email, имя и STAFF_SEED_PASSWORD (мин. 10 знаков)'); process.exit(1) }
const u = await ctx.internalAdapter.createUser({ email, name, role, emailVerified: true })
await ctx.internalAdapter.linkAccount({ userId: u.id, providerId: 'credential', accountId: u.id, password: await ctx.password.hash(pw) })
console.log('created', u.id)
