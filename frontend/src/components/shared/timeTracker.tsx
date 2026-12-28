'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { recordActivity } from '@utils/activity'

const activityEvents = ['keydown', 'pointerdown', 'wheel', 'touchmove', 'input']
const seconds = () => Math.floor(Date.now() / 1000)

export default function TimeTracker() {
    const pathname = usePathname()
    const studying = /^\/(course\/[^/]+|edit|add)(\/|$)/.test(pathname)

    useEffect(() => {
        if (!studying) return
        let start = 0
        let idleAt = 0

        function flush() {
            const end = Math.min(seconds(), idleAt)
            while (start && start < end) {
                const until = Math.min(start + 30, end)
                void recordActivity({ start, end: until })
                start = until
            }
            if (end === idleAt) start = 0
        }

        function pause() {
            flush()
            start = 0
        }

        function activity(event: Event) {
            if (!event.isTrusted || document.hidden || !document.hasFocus()) return
            if (event instanceof KeyboardEvent && event.repeat) return
            const now = seconds()
            if (now >= idleAt) pause()
            if (!start) start = now
            idleAt = now + 30
        }

        const interval = window.setInterval(flush, 15000)
        for (const event of activityEvents) window.addEventListener(event, activity, { passive: true })
        window.addEventListener('blur', pause)
        window.addEventListener('pagehide', pause)
        document.addEventListener('visibilitychange', pause)

        return () => {
            pause()
            window.clearInterval(interval)
            for (const event of activityEvents) window.removeEventListener(event, activity)
            window.removeEventListener('blur', pause)
            window.removeEventListener('pagehide', pause)
            document.removeEventListener('visibilitychange', pause)
        }
    }, [studying])

    return null
}
