'use client'

import GradeChart from '@parent/src/components/grades/gradeChart'
import Slider from '@parent/src/components/grades/slider'
import { useState } from 'react'

export default function GradeResults({ data }: { data: Grades | { error: string } | null }) {
    const [year, setYear] = useState<number | null>(null)
    if (!data) return <p role='status'>Loading grades…</p>
    if (!Array.isArray(data)) return <p role='alert'>Could not load grades.</p>

    const grades: Record<number, Record<string, number>> = {}
    for (const row of data) {
        if (!('Karakter' in row)) continue
        const year = Number(row.Årstall)
        const count = Number(row['Antall kandidater totalt'])
        if (!Number.isFinite(count) || !year || !/^[A-H]$/.test(row.Karakter)) continue
        grades[year] ??= {}
        grades[year][row.Karakter] = (grades[year][row.Karakter] ?? 0) + count
    }
    const years = Object.keys(grades)
        .map(Number)
        .sort((a, b) => b - a)

    if (!years.length) return <p>No grades found.</p>
    const selectedYear = year ?? years[0]

    return (
        <div className='w-full h-full flex flex-col'>
            <div className='grow min-h-0 w-full'>
                <GradeChart grades={grades} years={years} selectedYear={selectedYear} />
            </div>
            {years.length > 1 && (
                <div className='shrink-0 w-full pb-1'>
                    <Slider years={[...years].reverse()} selectedYear={selectedYear} setSelectedYear={setYear} />
                </div>
            )}
        </div>
    )
}
