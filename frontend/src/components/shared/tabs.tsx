import { CSSProperties } from 'react'

type TabsProps<T extends string> = {
    label: string
    tabs: Record<T, string>
    selected: T
    select: (tab: T) => void
}

export default function Tabs<T extends string>({ label, tabs, selected, select }: TabsProps<T>) {
    const names = Object.keys(tabs) as T[]
    const narrow = names.length <= 5 ? names.length : names.length % 3 ? 4 : 3

    return (
        <div
            role='group'
            aria-label={label}
            style={
                { '--narrow': `repeat(${narrow}, minmax(0, 1fr))`, '--wide': `repeat(${names.length}, minmax(0, 1fr))` } as CSSProperties
            }
            className='grid shrink-0 grid-cols-(--narrow) gap-2 md:grid-cols-(--wide)'
        >
            {names.map((tab) => (
                <button
                    key={tab}
                    type='button'
                    aria-pressed={tab === selected}
                    className='panel relative h-14 cursor-pointer text-lg tabular-nums text-login-text/60 transition-colors
                        after:absolute after:inset-x-4 after:bottom-0 after:h-1 hover:text-login-text focus-visible:outline-2
                        focus-visible:outline-login aria-pressed:text-login-text aria-pressed:after:bg-login'
                    onClick={() => select(tab)}
                >
                    {tabs[tab]}
                </button>
            ))}
        </div>
    )
}
