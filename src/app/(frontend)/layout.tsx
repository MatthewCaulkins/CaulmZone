import React from 'react'
import './styles.scss'

import { Header } from '@/components/Header/Header'

export const metadata = {
  metadataBase: new URL('https://caulm.zone'),
  title: 'Caulm Solutions',
  description:
    'Creative development, interactive experiences, and custom software. From ambitious ideas to thoughtful digital products.',
  openGraph: {
    title: 'Caulm | Creative Development & Technical Consulting',
    description: 'Creative engineering, full-stack development, and technical consulting.',
    url: 'https://caulm.zone',
    siteName: 'Caulm',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Caulm — Creative Development & Technical Consulting',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.jpg'],
  },
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <Header />

        <main>{children}</main>
      </body>
    </html>
  )
}
