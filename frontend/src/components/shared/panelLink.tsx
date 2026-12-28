import Link from 'next/link'
import { ReactNode } from 'react'

export default function PanelLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
    return (
        <Link
            href={href}
            className={`panel link-corner-hover flex h-full justify-between px-6 transition-colors hover:bg-login-text/10
                focus-visible:outline-2 focus-visible:outline-login ${className}`}
        >
            {children}
        </Link>
    )
}
