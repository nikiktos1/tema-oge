import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { AppProvider } from '@/context/AppContext'
import Navbar from '@/components/Navbar'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'ОГЭ Плюс — подготовка к ОГЭ с теорией и практикой',
  description:
    'Бесплатная платформа подготовки к ОГЭ: теория в один клик, пошаговые подсказки, пробные варианты и отслеживание прогресса.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AppProvider>
          <Navbar />
          {children}
          <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
            ОГЭ Плюс — теория в 1 клик, микрообучение и прогресс, который видно.
          </footer>
        </AppProvider>
      </body>
    </html>
  )
}
