// Strona informacyjna narzędzia Omobonus SEO Analyzer — wymagana do weryfikacji aplikacji OAuth w Google (Brand Verification).
// Publiczna, ale poza sitemap i z noindex: nie jest częścią oferty serwisu.
import type { Metadata } from 'next'
import Image from 'next/image'
import { LegalPageTemplate } from '@/components/legal-page-template'
import { toPageContent } from '@/lib/legal/legal-render'
import { POLICY_DATE } from '@/lib/legal/legal-texts-pl'

export const metadata: Metadata = {
  title: 'Omobonus SEO Analyzer',
  description: 'Wewnętrzne narzędzie Omobonus do analizy SEO, słów kluczowych i skuteczności reklam własnej strony (Google Ads API, tylko odczyt).',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-static'

const content = toPageContent({
  intro: '“Informacje o narzędziu Omobonus SEO Analyzer.”',
  title: 'Omobonus SEO Analyzer',
  lastUpdatedLabel: 'Ostatnia aktualizacja',
  dateLocale: 'pl-PL',
  lastUpdated: POLICY_DATE,
  sections: [
    {
      heading: 'Czym jest Omobonus SEO Analyzer',
      blocks: [{ p: 'Omobonus SEO Analyzer to wewnętrzny program Omobonus Sp. z o.o. do analizy SEO, słów kluczowych i skuteczności reklam naszej własnej strony serwis.omobonus.com.pl. Korzystamy z niego tylko my; nie jest oferowany klientom ani użytkownikom strony.' }],
    },
    {
      heading: 'Deweloper i kontakt',
      blocks: [{ ul: [
        'Omobonus Sp. z o.o., ul. Saperów 45/8, 53-151 Wrocław; NIP 8943160773, KRS 0000869086;',
        'e-mail: serwis@omobonus.com.pl, telefon: +48 793 759 262;',
        'strona: [serwis.omobonus.com.pl](https://serwis.omobonus.com.pl).',
      ] }],
    },
    {
      heading: 'Jak program korzysta z Google Ads API',
      blocks: [{ ul: [
        'pobiera statystyki kampanii własnego konta Google Ads: nazwy kampanii, wyświetlenia, kliknięcia, CTR i wydane środki;',
        'pobiera dane słów kluczowych z Planera słów kluczowych: propozycje słów i średnią miesięczną liczbę wyszukiwań;',
        'używa wyłącznie zakresu https://www.googleapis.com/auth/adwords i tylko do odczytu.',
      ] }],
    },
    {
      heading: 'Logowanie (Google OAuth)',
      blocks: [{ p: 'Dostęp do danych Google Ads program uzyskuje po zalogowaniu przez Google OAuth 2.0. Hasła do konta Google nie są przez nas widoczne ani zapisywane. Dostęp można w każdej chwili cofnąć w ustawieniach konta Google (myaccount.google.com/permissions).' }],
    },
    {
      heading: 'Czego program nie robi',
      blocks: [{ p: 'Program nie tworzy ani nie zmienia kampanii, stawek i budżetów. Nie odczytuje poczty, kontaktów, plików ani profilu konta Google i nie przekazuje danych osobom trzecim.' }],
    },
    {
      heading: 'Polityka prywatności',
      blocks: [{ p: 'Zasady przetwarzania danych Google, przechowywania, usuwania i odwołania dostępu opisuje sekcja „15. Omobonus SEO Analyzer (Google Ads API)” w [Polityce Prywatności](/polityka-prywatnosci).' }],
    },
  ],
})

// Logo i nazwa na początku strony (blok nagłówkowy w stylu strony).
content.sections.unshift({
  heading: '',
  body: (
    <div className="flex items-center gap-3">
      <Image src="/images/Logo_Omobonus_round_v2.webp" alt="Omobonus" width={64} height={64} priority />
      <p className="text-base md:text-lg font-cormorant font-bold">Omobonus Sp. z o.o. — Wrocław</p>
    </div>
  ),
})

export default function SeoAnalyzerPage() {
  return <LegalPageTemplate content={content} cardMarginBottomClass="-mb-[15%]" locale="pl" />
}
