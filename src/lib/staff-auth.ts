// Вход сотрудников AutoReset: перенос из omobonus-auth-lab/ba/lib/auth.ts (Better Auth, регистрации нет).
import { betterAuth } from 'better-auth'
import { admin } from 'better-auth/plugins'
import { createAuthMiddleware, APIError } from 'better-auth/api'
import Database from 'better-sqlite3'

const prod = process.env.NODE_ENV === 'production'

export const auth = betterAuth({
  database: new Database(process.env.STAFF_DB ?? './staff.db'),
  // в production секрет обязателен (BETTER_AUTH_SECRET); запасной — только для локальной проверки
  secret: process.env.BETTER_AUTH_SECRET ?? (prod ? undefined : 'local-dev-secret-local-dev-secret-0123456789'),
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
  session: { expiresIn: 60 * 60 * 12 }, // 12 ч = предел талона сотрудника
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/change-password') throw new APIError('FORBIDDEN', { message: 'Only administrator changes passwords' })
      if (ctx.path === '/admin/create-user' || ctx.path === '/admin/set-user-password') {
        const b = ctx.body as { password?: string; newPassword?: string } | undefined
        const pw = String((ctx.path === '/admin/create-user' ? b?.password : b?.newPassword) ?? '')
        if (pw.length < 10) throw new APIError('BAD_REQUEST', { message: 'Password min 10 chars' })
      }
    }),
    // смена пароля администратором отзывает сессии пользователя (только при успехе)
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/admin/set-user-password' && (ctx.context.returned as { status?: unknown } | undefined)?.status === true) {
        await ctx.context.internalAdapter.deleteUserSessions((ctx.body as { userId: string }).userId)
      }
    }),
  },
  plugins: [admin()],
})
