import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI Shorts Channel Automation',
  description: 'Automate your AI shorts channel with script generation and video creation',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
