import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/navbar'

export const metadata: Metadata = {
  title: 'Ratio — Post your take. Get ratioed.',
  description: 'Post hot takes, stake your reputation. Will you get ratioed or survive?',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-dark antialiased">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 pb-20">
          {children}
        </main>
      </body>
    </html>
  )
}
