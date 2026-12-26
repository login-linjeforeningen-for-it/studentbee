'use client'

import { useEffect, useRef } from 'react'

type SliderProps = {
    years: number[]
    selectedYear: number
    setSelectedYear: (year: number) => void
}

export default function Slider({ years, selectedYear, setSelectedYear }: SliderProps) {
    const container = useRef<HTMLDivElement>(null)
    const active = useRef<HTMLButtonElement>(null)
    const index = years.indexOf(selectedYear)
    const position = `${(index / Math.max(1, years.length - 1)) * 100}%`

    useEffect(() => {
        const list = container.current
        const button = active.current
        if (!list || !button || list.scrollWidth <= list.clientWidth) return

        const { left, right } = button.getBoundingClientRect()
        const bounds = list.getBoundingClientRect()
        if (left < bounds.left) list.scrollLeft += left - bounds.left
        if (right > bounds.right) list.scrollLeft += right - bounds.right
    }, [selectedYear])

    return (
        <div ref={container} className='w-full overflow-x-auto noscroll px-1 pt-3'>
            <div className='min-w-full w-max text-[10px] sm:text-xs font-mono'>
                <div
                    className='relative h-2 bg-login-800 rounded-lg focus-within:ring-1 ring-login/50'
                    style={{ marginInline: `${50 / years.length}%` }}
                >
                    <div className='absolute h-full bg-login rounded-lg' style={{ width: position }} />
                    <input
                        type='range'
                        aria-label='Exam year'
                        aria-valuetext={String(selectedYear)}
                        min={0}
                        max={years.length - 1}
                        value={index}
                        onChange={(event) => setSelectedYear(years[event.target.valueAsNumber])}
                        className='absolute -inset-x-2 -top-2 h-6 w-[calc(100%+1rem)] opacity-0 cursor-pointer z-10'
                    />
                    <div
                        className='absolute size-5 bg-login border-2 border-login-900 rounded-full top-1/2
                            -translate-y-1/2 -translate-x-1/2 pointer-events-none shadow-md'
                        style={{ left: position }}
                    />
                </div>
                <div className='grid grid-flow-col auto-cols-fr mt-1 text-login-300'>
                    {years.map((year) => (
                        <button
                            key={year}
                            type='button'
                            ref={year === selectedYear ? active : null}
                            aria-pressed={year === selectedYear}
                            className='cursor-pointer px-0.5 py-1 hover:text-login-200 aria-pressed:text-login aria-pressed:font-bold'
                            onClick={() => setSelectedYear(year)}
                        >
                            {year}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
