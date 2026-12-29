import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google'
import './globals.css'
import { AppShell } from '@/components/app-shell'
import { I18nProvider } from '@/components/i18n-provider'
import { Toaster } from '@/components/ui/sonner'
import { getI18n } from '@/lib/i18n/server'

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()

  return {
    title: {
      default: t('metaSiteTitle'),
      template: t('metaTitleTemplate'),
    },
    description: t('appDescription'),
    generator: 'v0.app',
    icons: {
      icon: [
        {
          url: '/icon-light-32x32.png',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icon-dark-32x32.png',
          media: '(prefers-color-scheme: dark)',
        },
        {
          url: '/icon.svg',
          type: 'image/svg+xml',
        },
      ],
      apple: '/apple-icon.png',
    },
  }
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f3f7f6',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { locale, dir } = await getI18n()

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${plexArabic.variable} ${geistMono.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <I18nProvider locale={locale}>
          <AppShell>{children}</AppShell>
          <Toaster theme="light" position="top-center" dir={dir} />
        </I18nProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
