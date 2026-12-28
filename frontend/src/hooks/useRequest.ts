import { useEffect, useRef, useState } from 'react'

const kept = new Map<string, unknown>()

export default function useRequest<T>(key: string, request: () => Promise<T>, keep = false) {
    const [data, setData] = useState(() => (keep ? (kept.get(key) as T | undefined) : undefined))
    const [error, setError] = useState<Error>()
    const latest = useRef(0)

    async function reload() {
        const call = ++latest.current

        try {
            const answer = await request()

            if (keep) {
                kept.set(key, answer)
            }

            if (call === latest.current) {
                setData(answer)
                setError(undefined)
            }
        } catch (error) {
            if (call === latest.current) {
                setError(error as Error)
            }
        }
    }

    useEffect(() => {
        reload()
        return () => {
            latest.current++
        }
    }, [key])

    return { data, error, reload }
}
