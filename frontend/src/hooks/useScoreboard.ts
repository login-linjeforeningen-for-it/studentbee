import { useEffect, useRef, useState } from 'react'
import { getScoreboard } from '@utils/api'

const batch = 30

export default function useScoreboard() {
    const [rows, setRows] = useState<ScoreboardEntry[]>()
    const [limit, setLimit] = useState(batch)
    const [failed, setFailed] = useState(false)
    const batches = useRef<ScoreBatch[]>([])
    const end = useRef<HTMLDivElement>(null)
    const more = !!rows && rows.length > limit

    useEffect(() => {
        let cancelled = false
        let pending = false

        async function refresh() {
            if (document.hidden || pending) {
                return
            }

            pending = true

            try {
                const previous = batches.current
                const result = await getScoreboard(
                    limit + 1,
                    previous.map(({ version }) => version)
                )

                if (!cancelled) {
                    batches.current = result.map((page, index) => (page.rows ? page : previous[index]))
                    setRows(batches.current.flatMap((page) => page.rows ?? []))
                    setFailed(false)
                }
            } catch {
                if (!cancelled) {
                    setFailed(true)
                }
            } finally {
                pending = false
            }
        }

        refresh()
        const timer = setInterval(refresh, 15_000)
        document.addEventListener('visibilitychange', refresh)

        return () => {
            cancelled = true
            clearInterval(timer)
            document.removeEventListener('visibilitychange', refresh)
        }
    }, [limit])

    useEffect(() => {
        if (!more || !end.current) {
            return
        }

        const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setLimit((size) => size + batch), {
            rootMargin: '160px'
        })
        observer.observe(end.current)
        return () => observer.disconnect()
    }, [more])

    return { rows: rows?.slice(0, limit), failed, more, end }
}
