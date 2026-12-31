// Языки сервисного раздела: украинский по умолчанию, польский по переключателю; русского нет.
import { cookies } from 'next/headers'
export type StaffLang = 'uk' | 'pl'
export const STAFF_LANGS: StaffLang[] = ['uk', 'pl']
export const pickLang = (v?: string | null): StaffLang => (v === 'pl' ? 'pl' : 'uk')
export async function staffLang(q?: string): Promise<StaffLang> {
  return pickLang(q ?? (await cookies()).get('ar_lang')?.value)
}
export const T = {
  uk: { signin: 'Вхід для працівників', desc: 'Введіть e-mail і пароль працівника.', email: 'E-mail', pass: 'Пароль', go: 'Увійти', bad: 'Невірний e-mail або пароль', out: 'Вийти', panel: 'Панель', back: 'До сервісу',
    title: 'Панель працівників', name: "Ім'я та прізвище", pass10: 'Пароль (мін. 10 символів)', add: 'Додати працівника', added: 'Працівника додано.', noadm: 'Немає прав адміністратора.',
    admin: 'адміністратор', staff: 'працівник', banned: 'заблокований', active: 'активний', newpass: 'Новий пароль', chpass: 'Змінити пароль', pwdone: 'Пароль змінено.', on: 'Увімкнути доступ', off: 'Вимкнути доступ', ondone: 'Доступ увімкнено.', offdone: 'Доступ вимкнено.', err: 'Помилка' },
  pl: { signin: 'Logowanie dla pracowników', desc: 'Podaj e-mail i hasło pracownika.', email: 'E-mail', pass: 'Hasło', go: 'Zaloguj', bad: 'Nieprawidłowy e-mail lub hasło', out: 'Wyloguj', panel: 'Panel', back: 'Do serwisu',
    title: 'Panel pracowników', name: 'Imię i nazwisko', pass10: 'Hasło (min. 10 znaków)', add: 'Dodaj pracownika', added: 'Dodano pracownika.', noadm: 'Brak uprawnień administratora.',
    admin: 'administrator', staff: 'pracownik', banned: 'zablokowany', active: 'aktywny', newpass: 'Nowe hasło', chpass: 'Zmień hasło', pwdone: 'Hasło zmienione.', on: 'Włącz dostęp', off: 'Wyłącz dostęp', ondone: 'Dostęp włączony.', offdone: 'Dostęp wyłączony.', err: 'Błąd' },
} as const
