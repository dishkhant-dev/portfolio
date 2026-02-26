import React from "react"
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'

import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

export const metadata: Metadata = {
  title: 'Dish Khant | Full Stack Developer',
  description: 'Full Stack Developer specializing in Next.js, React, Node.js, MongoDB, Express.js. Building performant, scalable web applications with modern technologies.',
  keywords: ['Full Stack Developer', 'Next.js', 'React', 'MERN Stack', 'Node.js', 'MongoDB', 'TypeScript'],
}

export const viewport: Viewport = {
  themeColor: '#0f1319',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="noise-overlay font-sans antialiased">
        <Analytics />
        <SpeedInsights />
        {children}
      </body>
    </html>
  )
}
