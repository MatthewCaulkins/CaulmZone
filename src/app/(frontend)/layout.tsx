import React from 'react'
import './styles.scss'

import { Header } from '@/components/Header/Header'

export const metadata = {
  title: 'Caulm Solutions | Ideas Start Here',
  description:
    'Creative development, interactive experiences, and custom software. From ambitious ideas to thoughtful digital products.',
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
