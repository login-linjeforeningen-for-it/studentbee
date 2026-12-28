import { ReactNode } from 'react'
import 'uibee/styles'
import './globals.css'
import Topbar from '@components/shared/nav'
import { cookies } from 'next/headers'
import localFont from 'next/font/local'
import { Toaster } from 'uibee/components'
import TimeTracker from '@components/shared/timeTracker'

const poppins = localFont({
    src: [
        { path: './fonts/poppins-latin-400.woff2', weight: '400' },
        { path: './fonts/poppins-latin-500.woff2', weight: '500' },
        { path: './fonts/poppins-latin-600.woff2', weight: '600' }
    ]
})

export const metadata = {
    description: 'Practice for your exams with multiple-choice questions.'
}

export default async function RootLayout({ children }: { children: ReactNode }) {
    const Cookies = await cookies()
    const theme = Cookies.get('theme')?.value || 'dark'
    const loggedIn = !!Cookies.get('access_token')?.value

    return (
        <html lang='en' className={`h-dvh w-full ${theme} ${poppins.className}`}>
            <body data-logged-in={loggedIn} className='bg-login-800 grid grid-rows-[var(--h-navbar)_1fr] gap-0 w-full h-full noscroll'>
                <nav className='fixed top-0 row-span-1 w-full h-(--h-navbar) z-100'>
                    <Topbar />
                </nav>
                <main className='row-start-2 h-full min-h-0 w-full'>{children}</main>
                <div className='contents max-lg:*:bottom-20! max-sm:*:right-3! max-sm:*:w-[calc(100%-1.5rem)]!'>
                    <Toaster />
                </div>
                {loggedIn && <TimeTracker />}
            </body>
        </html>
    )
}
