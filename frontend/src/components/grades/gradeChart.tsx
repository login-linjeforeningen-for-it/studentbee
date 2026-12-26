'use client'

import { useEffect, useRef, useState } from 'react'

type GradeProp = Record<string, number>

type GradesProps = {
    selectedYear: number
    years: number[]
    grades: Record<number, GradeProp>
}

const letters = ['F', 'E', 'D', 'C', 'B', 'A']

function summarize(grades: GradeProp) {
    const { A = 0, B = 0, C = 0, D = 0, E = 0, F = 0, G = 0, H = 0 } = grades
    const graded = A + B + C + D + E + F
    const binary = G + H
    const total = graded + binary
    return {
        graded,
        binary,
        failureRate: total ? ((F + H) / total) * 100 : null,
        average: graded ? (A * 5 + B * 4 + C * 3 + D * 2 + E) / graded : null
    }
}

function ChartHeader({ title, value }: { title: string; value: string | number }) {
    return (
        <h3 className='mb-1 flex shrink-0 items-center justify-between gap-2 px-1 text-login-100'>
            <span className='text-[10px] font-semibold uppercase tracking-wider'>{title}</span>
            <span className='text-xs font-medium tabular-nums'>{value}</span>
        </h3>
    )
}

export default function GradeChart({ grades, years, selectedYear }: GradesProps) {
    const currentGrades = grades[selectedYear]
    const { graded, binary, failureRate, average } = summarize(currentGrades)
    const sortedYears = [...years].reverse()
    const annual = sortedYears.map((year) => summarize(grades[year]))
    const gradeLabel = average === null ? 'N/A' : `${letters[Math.round(average)]} (${average.toFixed(2)}/5)`

    return (
        <div
            className='grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-[1.5fr_1fr] gap-2 w-full
            h-full overflow-y-auto lg:overflow-hidden p-1'
        >
            {/* Bar Chart Section */}
            <div
                className='w-full bg-login-900 p-2 rounded-lg border border-login-800 lg:col-span-2 flex
                flex-col min-h-40 lg:min-h-0 lg:h-full'
            >
                <ChartHeader title='Grade Distribution' value={selectedYear} />
                <div className='grow min-h-0 w-full'>
                    {graded > 0 ? (
                        <BarChart data={getGradeData('alp', currentGrades)} total={graded} />
                    ) : binary > 0 ? (
                        <BarChart data={getGradeData('bin', currentGrades)} total={binary} />
                    ) : (
                        <div className='w-full h-full flex items-center justify-center text-login-200 text-xs'>No data for this year</div>
                    )}
                </div>
            </div>

            {/* Line Charts Section */}
            <div className='w-full bg-login-900 p-2 rounded-lg border border-login-800 flex flex-col min-h-36 lg:min-h-0 lg:h-full'>
                <ChartHeader title='Fail Percentage' value={failureRate === null ? 'N/A' : `${failureRate.toFixed(1)}%`} />
                <div className='grow min-h-0'>
                    <LineChart
                        data={annual.map((item) => item.failureRate)}
                        labels={sortedYears}
                        selectedYear={selectedYear}
                        color='#F87171'
                        formatY={(val) => `${Math.round(val)}%`}
                    />
                </div>
            </div>

            <div className='w-full bg-login-900 p-2 rounded-lg border border-login-800 flex flex-col min-h-36 lg:min-h-0 lg:h-full'>
                <ChartHeader title='Average Grade' value={gradeLabel} />
                <div className='grow min-h-0'>
                    <LineChart
                        data={annual.map((item) => item.average)}
                        labels={sortedYears}
                        selectedYear={selectedYear}
                        color='#FDBA74'
                        formatY={(val) => {
                            return letters[Math.round(val)] || ''
                        }}
                        min={0}
                        max={5}
                    />
                </div>
            </div>
        </div>
    )
}

function getGradeData(type: 'alp' | 'bin', currentGrades: GradeProp) {
    const colors = {
        A: '#2F6F3A',
        B: '#567A1E',
        C: '#A9730D',
        D: '#B85E2E',
        E: '#B0463C',
        F: '#7A1E1E',
        G: '#2F6F3A',
        H: '#7A1E1E'
    } as Record<string, string>

    if (type === 'alp') {
        return [
            { label: 'A', value: currentGrades.A || 0, color: colors.A },
            { label: 'B', value: currentGrades.B || 0, color: colors.B },
            { label: 'C', value: currentGrades.C || 0, color: colors.C },
            { label: 'D', value: currentGrades.D || 0, color: colors.D },
            { label: 'E', value: currentGrades.E || 0, color: colors.E },
            { label: 'F', value: currentGrades.F || 0, color: colors.F }
        ]
    }

    return [
        { label: 'Pass', value: currentGrades.G || 0, color: colors.G },
        { label: 'Fail', value: currentGrades.H || 0, color: colors.H }
    ]
}

function BarChart({ data, total }: { data: { label: string; value: number; color: string }[]; total: number }) {
    const maxVal = Math.max(...data.map((d) => d.value))

    return (
        <div className='w-full h-full flex items-end justify-between gap-2 px-2'>
            {data.map((d, i) => {
                const percentage = total > 0 ? (d.value / total) * 100 : 0
                const heightPct = maxVal > 0 ? (d.value / maxVal) * 100 : 0

                return (
                    <div key={i} className='flex flex-col items-center h-full flex-1 group relative'>
                        {/* Bar Container */}
                        <div className='w-full grow flex items-end justify-center relative'>
                            {/* Tooltip */}
                            <div
                                className='absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-login-800
                                text-login-50 text-xs px-2 py-1 rounded pointer-events-none whitespace-nowrap border border-login-700 z-10'
                            >
                                {d.value} ({Math.round(percentage)}%)
                            </div>

                            <div
                                className='w-full rounded-t-sm transition-all duration-500 ease-out hover:brightness-110'
                                style={{
                                    height: `${heightPct}%`,
                                    backgroundColor: d.color,
                                    minHeight: d.value > 0 ? '4px' : '0',
                                    boxShadow: 'inset 0 -6px 12px rgba(0,0,0,0.35)',
                                    border: '1px solid rgba(255,255,255,0.04)'
                                }}
                            />
                        </div>

                        {/* Labels */}
                        <div className='flex flex-col items-center justify-start pt-2'>
                            <span className='text-xs font-bold text-login-100'>{d.label}</span>
                            <span className='text-[10px] text-login-200'>{Math.round(percentage)}%</span>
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
    min,
    max
}: {
    data: (number | null)[]
    labels: number[]
    selectedYear: number
    color: string
    formatY: (val: number) => string
    min?: number
    max?: number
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

    const validData = data.filter((d) => d !== null) as number[]
    const dataMin = min !== undefined ? min : Math.min(...validData, 0)
    const dataMax = max !== undefined ? max : Math.max(...validData, 100)
    const range = dataMax - dataMin || 1

    const getX = (index: number) => {
        if (width === 0) return 0
        if (labels.length === 1) return width / 2
        return padding.left + (index / (labels.length - 1)) * (width - padding.left - padding.right)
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
    const ticks = max === 5 ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1]

    return (
        <div ref={containerRef} className='w-full h-full min-h-0 relative'>
            {width > 0 && height > 0 && (
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className='absolute inset-0 w-full h-full overflow-visible'
                    preserveAspectRatio='none'
                >
                    {/* Grid Lines */}
                    {ticks.map((t) => {
                        const val = dataMin + t * range
                        const y = getY(val)
                        return (
                            <g key={t}>
                                <line
                                    x1={padding.left}
                                    y1={y}
                                    x2={width - padding.right}
                                    y2={y}
                                    stroke={'#2b2b2b'}
                                    strokeWidth='1'
                                    strokeDasharray='4 4'
                                />
                                <text x={padding.left - 12} y={y + 4} textAnchor='end' className='text-[10px] fill-login-200 font-mono'>
                                    {formatY(val)}
                                </text>
                            </g>
                        )
                    })}

                    {labels.map((year, i) => {
                        const step = Math.ceil(labels.length / 5)
                        if (i % step !== 0 && i !== labels.length - 1) return null

                        return (
                            <text
                                key={year}
                                x={getX(i)}
                                y={height - 5}
                                textAnchor='middle'
                                className='text-[10px] fill-login-200 font-mono'
                            >
                                {year}
                            </text>
                        )
                    })}

                    {/* The Line */}
                    <path d={pathD} fill='none' stroke={color} strokeWidth='4' strokeLinecap='round' strokeLinejoin='round' />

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
                                fill={isSelected ? color : '#181818'}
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
