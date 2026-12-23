import { Figtree } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { MobileNavigation } from '@/components/mobile-navigation'
import {siteOrigin} from '@/lib/site-origin'

const ui = Figtree({ subsets: ['latin'], variable: '--font-ui', display: 'swap' })

export const metadata: Metadata = {
  metadataBase:new URL(siteOrigin()),
  title: 'Mend | Find doctors and care for your family',
  description:
    'Explore doctors, compare consultation fees, book appointments, and discover veterinary care for your pets.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#10151d' },
  ],
  userScalable: true,
}

/**
 * Runs before first paint so the correct theme class is on <html> already.
 * Without this the page renders light, then snaps to dark on hydration.
 * It also follows a device that changes theme while the page is open.
 */
const themeBootScript = `
(function () {
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    var stored;
    try { stored = localStorage.getItem('mend-theme'); } catch (e) {}
    document.documentElement.classList.toggle('dark', stored === 'dark' || (stored !== 'light' && device.matches));
  }
  apply();
  device.addEventListener('change', apply);
})();
`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={`${ui.variable} font-sans`}>
        {children}
        <MobileNavigation />
      </body>
    </html>
  )
}
