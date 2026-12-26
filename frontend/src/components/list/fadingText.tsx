'use client'

import { useEffect, useRef } from 'react'

export default function FadingText({ children, className = '' }: { children: string; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const label = ref.current
        if (!label) return

        const observer = new ResizeObserver(() => {
            label.toggleAttribute('data-overflow', label.scrollWidth > label.clientWidth)
        })
        observer.observe(label)
        return () => observer.disconnect()
    }, [children, className])

    return (
        <span
            ref={ref}
            className={`min-w-0 overflow-hidden whitespace-nowrap data-overflow:mask-r-from-[calc(100%-2.5rem)]
                data-overflow:mask-r-to-100% ${className}`}
        >
            {children}
        </span>
    )
}
