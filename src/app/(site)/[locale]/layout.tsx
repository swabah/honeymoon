import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { DM_Serif_Display, El_Messiri, Geist, IBM_Plex_Sans_Arabic } from 'next/font/google'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import '../globals.css'
import { BagDrawer } from '@/components/site/BagDrawer'
import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { OfferBar } from '@/components/site/OfferBar'
import { QuickView } from '@/components/site/QuickView'
import { WhatsAppButton } from '@/components/site/WhatsAppButton'
import { routing } from '@/i18n/routing'
import { getSettings } from '@/lib/catalog'
import { siteUrl } from '@/lib/seo'

// Latin letters use DM Serif Display and Geist. Neither has Arabic letters, so each has an Arabic partner.
// The generated fallbacks are off: they would catch Arabic letters before the partner does.
const dmSerif = DM_Serif_Display({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-dm-serif',
  display: 'swap',
  adjustFontFallback: false,
})
// The accented letters of the same font. Chrome otherwise builds the ā in Mānuka from two parts and puts the
// line in the wrong place, so this comes first in the font list.
const dmSerifAccents = localFont({
  src: [
    { path: '../../../fonts/dm-serif-display-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: '../../../fonts/dm-serif-display-latin-ext-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-dm-serif-accents',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-024F' }],
})
const geist = Geist({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-geist',
  display: 'swap',
  adjustFontFallback: false,
})
const messiri = El_Messiri({
  subsets: ['arabic'],
  variable: '--font-messiri',
  display: 'swap',
})
const plex = IBM_Plex_Sans_Arabic({
  weight: ['400', '500', '600'],
  subsets: ['arabic'],
  variable: '--font-plex',
  display: 'swap',
})

// Pages are cached and refreshed when content is saved. The timer covers offers that end on their own.
export const revalidate = 300

// Nothing is built ahead of time, so a build does not need the database.
export const generateStaticParams = () => []

export const viewport: Viewport = { themeColor: '#0d251e' }

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'site' })
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t('name'), template: `%s | ${t('name')}` },
    description: t('description'),
  }
}

export default async function SiteLayout({ children, params }: Props & { children: ReactNode }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const [t, settings] = await Promise.all([getTranslations('nav'), getSettings(locale)])

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${dmSerif.variable} ${dmSerifAccents.variable} ${geist.variable} ${messiri.variable} ${plex.variable}`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <NextIntlClientProvider>
          <a
            href="#content"
            className="btn-primary fixed start-4 top-4 z-50 -translate-y-24 focus:translate-y-0"
          >
            {t('skip')}
          </a>
          <OfferBar locale={locale} />
          <Header locale={locale} />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer locale={locale} />
          <WhatsAppButton locale={locale} />
          <QuickView />
          <BagDrawer deliveryNote={settings.deliveryNote} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
