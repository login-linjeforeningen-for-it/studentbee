import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Shortcuts from './shortcuts'

type ProgressProps = {
    id: string
    current: number
    cards: Card[]
    solved: string[]
}

export default function Progress({ id, current, cards, solved }: ProgressProps) {
    const list = useRef<HTMLElement>(null)

    useEffect(() => {
        const active = list.current?.querySelector<HTMLElement>('[aria-current]')
        if (list.current && active) {
            list.current.scrollTop = active.offsetTop - list.current.offsetTop - list.current.clientHeight / 2
        }
    }, [current])

    return (
        <aside className='flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start'>
            <h2 className='text-2xl tabular-nums'>
                {solved.length} of {cards.length} solved
            </h2>
            <nav
                ref={list}
                aria-label='Questions'
                className='noscroll grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] lg:grid-cols-8 gap-1 overflow-y-auto lg:max-h-[calc(100dvh-14rem)]'
            >
                {cards.map((card, index) => {
                    const isSolved = solved.includes(card.question)
                    const color =
                        index === current
                            ? 'bg-login font-semibold text-black'
                            : isSolved
                              ? 'bg-green-500/12 text-green-400 hover:bg-green-500/20 light:bg-green-700/12 light:text-green-800'
                              : 'bg-login-text/6 text-login-text/80 hover:bg-login-text/14 hover:text-login-text'

                    return (
                        <Link
                            key={card.id}
                            href={`/course/${id}/${index + 1}`}
                            prefetch={false}
                            title={card.question}
                            aria-label={`Question ${index + 1}${isSolved ? ', solved' : ''}`}
                            aria-current={index === current ? 'page' : undefined}
                            className={`grid h-10 lg:h-8 lg:text-xs place-items-center rounded-sm text-sm tabular-nums transition-colors
                                focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-login-text ${color}`}
                        >
                            {index + 1}
                        </Link>
                    )
                })}
            </nav>
            <Shortcuts />
        </aside>
    )
}
