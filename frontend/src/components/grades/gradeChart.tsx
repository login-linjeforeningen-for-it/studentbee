'use client'

import { useEffect, useRef, useState } from 'react'

type Grades = Record<string, number>

type GradeChartProps = {
    selectedYear: string
    grades: Record<string, Grades>
}

function count(grades: Grades, labels: string) {
    return [...labels].reduce((sum, label) => sum + grades[label], 0)
}

function failRatio(grades: Grades) {
    const total = count(grades, 'ABCDEFGH')

    return total ? (count(grades, 'FH') / total) * 100 : null
}

function average(grades: Grades) {
    const letters = count(grades, 'ABCDEF')

    return letters ? [...'FEDCBA'].reduce((sum, label, points) => sum + grades[label] * points, 0) / letters : null
}

export default function GradeChart({ grades, selectedYear }: GradeChartProps) {
    const years = Object.keys(grades)
    const current = grades[selectedYear]
    const letters = count(current, 'ABCDEF')
    const passFail = count(current, 'GH')
    const failed = failRatio(current)
    const mean = average(current)

    return (
        <div className='grid gap-2 lg:grid-cols-2'>
            <section className='panel p-6 md:p-8 lg:col-span-2'>
                <h2 className='mb-6 text-2xl'>Grades in {selectedYear}</h2>
                <div className='h-72'>
                    {letters > 0 ? (
                        <BarChart data={getGradeData('alp', current)} total={letters} />
                    ) : passFail > 0 ? (
                        <BarChart data={getGradeData('bin', current)} total={passFail} />
                    ) : (
                        <p className='text-sm text-login-text/70'>No grades for this year.</p>
                    )}
                </div>
            </section>

            <section className='panel p-6 md:p-8'>
                <h2 className='mb-4 flex items-baseline justify-between gap-4 text-2xl'>
                    Failed
                    {failed !== null && <span className='tabular-nums'>{failed.toFixed(1)}%</span>}
                </h2>
                <div className='h-52'>
                    <LineChart
                        data={years.map((year) => failRatio(grades[year]))}
                        labels={years}
                        selectedYear={selectedYear}
                        color='#F87171'
                        formatY={(val) => `${Math.round(val)}%`}
                        ticks={[0, 25, 50, 75, 100]}
                    />
                </div>
            </section>

            {mean !== null && (
                <section className='panel p-6 md:p-8'>
                    <h2 className='mb-4 flex items-baseline justify-between gap-4 text-2xl'>
                        Average grade
                        <span className='tabular-nums'>
                            {'FEDCBA'[Math.round(mean)]} <span className='text-base text-login-text/70'>{mean.toFixed(1)} of 5</span>
                        </span>
                    </h2>
                    <div className='h-52'>
                        <LineChart
                            data={years.map((year) => average(grades[year]))}
                            labels={years}
                            selectedYear={selectedYear}
                            color='var(--color-login)'
                            formatY={(val) => 'FEDCBA'[val]}
                            ticks={[0, 1, 2, 3, 4, 5]}
                        />
                    </div>
                </section>
            )}
        </div>
    )
}

function getGradeData(type: 'alp' | 'bin', current: Grades) {
    const pass = 'var(--color-login)'
    const fail = '#F87171'

    if (type === 'alp') {
        return ['A', 'B', 'C', 'D', 'E', 'F'].map((label) => ({
            label,
            value: current[label],
            color: label === 'F' ? fail : pass
        }))
    }

    return [
        { label: 'Pass', value: current.G, color: pass },
        { label: 'Fail', value: current.H, color: fail }
    ]
}

function BarChart({ data, total }: { data: { label: string; value: number; color: string }[]; total: number }) {
    const maxVal = Math.max(...data.map((d) => d.value))

    return (
        <div className='w-full h-full flex items-end justify-between'>
            {data.map((d, i) => {
                const percentage = total > 0 ? (d.value / total) * 100 : 0
                const heightPct = maxVal > 0 ? (d.value / maxVal) * 100 : 0

                return (
                    <div key={i} className='flex flex-col items-center h-full flex-1 group relative'>
                        {/* Bar Container */}
                        <div className='w-full grow flex items-end justify-center px-1 sm:px-3'>
                            <div
                                className='w-full max-w-24 rounded-t-sm transition-[height] duration-300 ease-out'
                                style={{
                                    height: `${heightPct}%`,
                                    backgroundColor: d.color,
                                    minHeight: d.value > 0 ? '4px' : '0'
                                }}
                            />
                        </div>

                        {/* Labels */}
                        <div className='flex flex-col items-center border-t border-login-text/15 self-stretch pt-2'>
                            <span className='text-lg font-semibold'>{d.label}</span>
                            <span className='text-sm tabular-nums text-login-text/70 max-sm:text-xs'>{d.value}</span>
                            <span className='text-sm tabular-nums text-login-text/70 max-sm:text-xs'>{Math.round(percentage)}%</span>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

function LineChart({
    data,
    labels,
    selectedYear,
    color,
    formatY,
    ticks
}: {
    data: (number | null)[]
    labels: string[]
    selectedYear: string
    color: string
    formatY: (val: number) => string
    ticks: number[]
}) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect()
                setDimensions({ width, height })
            }
        }

        updateDimensions()

        const resizeObserver = new ResizeObserver((entries) => {
            if (entries.length > 0) {
                window.requestAnimationFrame(updateDimensions)
            }
        })

        if (containerRef.current) {
            resizeObserver.observe(containerRef.current)
        }

        return () => resizeObserver.disconnect()
    }, [])

    const { width, height } = dimensions
    const padding = { top: 20, right: 20, bottom: 30, left: 40 }

    const dataMin = ticks[0]
    const range = ticks[ticks.length - 1] - dataMin

    const getX = (index: number) => {
        if (width === 0) return 0
        const position = labels.length === 1 ? 0.5 : index / (labels.length - 1)
        return padding.left + position * (width - padding.left - padding.right)
    }

    const getY = (val: number) => {
        if (height === 0) return 0
        return height - padding.bottom - ((val - dataMin) / range) * (height - padding.top - padding.bottom)
    }

    const points = data
        .map((val, i) => {
            if (val === null) return null
            return { x: getX(i), y: getY(val) }
        })
        .filter((p): p is { x: number; y: number } => p !== null)

    const getSmoothPath = (points: { x: number; y: number }[]) => {
        if (points.length === 0) return ''
        if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

        let d = `M ${points[0].x} ${points[0].y}`

        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i === 0 ? 0 : i - 1]
            const p1 = points[i]
            const p2 = points[i + 1]
            const p3 = points[i + 2] || p2

            const tension = 0.2
            const cp1x = p1.x + (p2.x - p0.x) * tension
            const cp1y = p1.y + (p2.y - p0.y) * tension
            const cp2x = p2.x - (p3.x - p1.x) * tension
            const cp2y = p2.y - (p3.y - p1.y) * tension

            d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
        }
        return d
    }

    const pathD = getSmoothPath(points)

    return (
        <div ref={containerRef} className='w-full h-full relative'>
            {width > 0 && height > 0 && (
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className='absolute inset-0 w-full h-full overflow-visible'
                    preserveAspectRatio='none'
                >
                    {/* Grid Lines */}
                    {ticks.map((val) => {
                        const y = getY(val)
                        return (
                            <g key={val}>
                                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} className='stroke-login-text/15' />
                                <text x={padding.left - 5} y={y + 4} textAnchor='end' className='text-xs fill-login-text/70 tabular-nums'>
                                    {formatY(val)}
                                </text>
                            </g>
                        )
                    })}

                    {labels.map((year, i) => {
                        const step = Math.ceil(labels.length / 5)
                        if ((labels.length - 1 - i) % step !== 0) return null

                        return (
                            <text
                                key={year}
                                x={getX(i)}
                                y={height - 5}
                                textAnchor='middle'
                                className='text-xs fill-login-text/70 tabular-nums'
                            >
                                {year}
                            </text>
                        )
                    })}

                    {/* The Line */}
                    <path d={pathD} fill='none' stroke={color} strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' />

                    {/* Data Points */}
                    {data.map((val, i) => {
                        if (val === null) return null
                        const isSelected = labels[i] === selectedYear
                        return (
                            <circle
                                key={i}
                                cx={getX(i)}
                                cy={getY(val)}
                                r={isSelected ? 6 : 3}
                                fill={isSelected ? color : 'var(--color-login-800)'}
                                stroke={color}
                                strokeWidth='2'
                                className='transition-all duration-300'
                            />
                        )
                    })}
                </svg>
            )}
        </div>
    )
}
