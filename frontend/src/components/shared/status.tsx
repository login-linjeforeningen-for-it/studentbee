import { ReactNode } from 'react'

export function Loading({ className = 'h-64' }: { className?: string }) {
    return <div role='status' aria-label='Loading' className={`panel animate-pulse ${className}`} />
}

export function Message({ children }: { children: ReactNode }) {
    return <p className='text-lg text-login-text/70'>{children}</p>
}
