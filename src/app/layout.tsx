import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { PilotProvider } from '../store'
import './globals.css'

export const metadata: Metadata = { title:'Nivaran-360 | CM Helpline 181', description:'Human-led civic grievance intelligence for the Indore & Bhopal pilot.' }
export default function RootLayout({children}:{children:ReactNode}) {
  return <html lang="en"><body><PilotProvider>{children}</PilotProvider></body></html>
}
