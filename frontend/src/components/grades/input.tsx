'use client'

import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'

type Props = {
    codes: string[]
    names: Record<string, string>
    course: string
    children: ReactNode
}

const batch = 48
const href = (code: string) => `/grades/${encodeURIComponent(code)}`

export default function GradeBrowser({ codes, names, course, children }: Props) {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [limit, setLimit] = useState(batch)
    const end = useRef<HTMLDivElement>(null)
    const toggle = useRef<HTMLButtonElement>(null)
    const router = useRouter()
    const term = query.trim().toUpperCase()
    const browsing = !course || open
    const titles = useMemo(() => new Map(Object.entries(names).map(([code, name]) => [code, name.toUpperCase()])), [names])
    const matches = useMemo(() => {
        if (!term) return codes
        return codes.filter((code) => code.includes(term) || titles.get(code)?.includes(term))
    }, [codes, titles, term])

    useEffect(() => {
        if (!end.current) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setLimit((value) => value + batch)
            },
            { rootMargin: '180px' }
        )
        observer.observe(end.current)
        return () => observer.disconnect()
    }, [limit, matches, browsing])

    function close() {
        setQuery('')
        setLimit(batch)
        setOpen(false)
        toggle.current?.focus()
    }

    return (
        <>
            <button
                ref={toggle}
                type='button'
                aria-label={open ? 'Close search' : 'Search courses'}
                aria-expanded={open}
                onClick={() => (open ? close() : setOpen(true))}
                className='absolute right-0 top-6 z-10 grid size-10 cursor-pointer place-items-center rounded-xl
                    text-login-100 hover:bg-login-600 hover:text-login sm:top-10'
            >
                {open ? <X size={20} /> : <Search size={20} />}
            </button>
            {open && (
                <input
                    autoFocus
                    type='search'
                    aria-label='Course code or name'
                    placeholder='Search by code or name'
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value)
                        setLimit(batch)
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') close()
                        if (event.key === 'Enter' && term) {
                            const code = matches.includes(term) || !matches.length ? term : matches[0]
                            router.push(href(code))
                            close()
                        }
                    }}
                    className='mt-4 w-full rounded-xl bg-login-900 px-4 py-3 outline-none focus:ring-1 focus:ring-login/40'
                />
            )}
            {browsing ? (
                <div className='mt-5'>
                    {!matches.length && <p role='status'>No matching courses.</p>}
                    <div className='grid gap-2 lg:grid-cols-2'>
                        {matches.slice(0, limit).map((code) => (
                            <Link
                                key={code}
                                href={href(code)}
                                prefetch={false}
                                className='group flex min-w-0 items-center gap-3 rounded-xl bg-login-900 px-3 py-3
                                    text-sm transition-colors hover:bg-login-600 sm:px-4'
                            >
                                <span className='shrink-0 font-medium'>{code}</span>
                                <span className='truncate text-login-100'>{names[code]}</span>
                                <ChevronRight size={16} className='ml-auto shrink-0 text-login-300 group-hover:text-login' />
                            </Link>
                        ))}
                    </div>
                    {matches.length > limit && <div ref={end} className='h-px' />}
                </div>
            ) : (
                <>
                    <div className='my-3 flex items-center gap-3 text-sm'>
                        <Link href='/grades' className='flex items-center gap-1 text-login-100 hover:text-login'>
                            <ArrowLeft size={16} /> All courses
                        </Link>
                        <span>{course}</span>
                    </div>
                    {children}
                </>
            )}
        </>
    )
}
