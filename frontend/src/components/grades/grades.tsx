import { useState } from 'react'
import { Loading, Message } from '@components/shared/status'
import Tabs from '@components/shared/tabs'
import useRequest from '@hooks/useRequest'
import { getGrades } from '@utils/api'
import { countGrades } from '@utils/grades'
import GradeChart from './gradeChart'

export default function Grades({ code }: { code: string }) {
    const { data, error } = useRequest(`grades-${code}`, () => getGrades(code), true)
    const grades = countGrades(data ?? [])
    const years = Object.keys(grades)
    const [selected, setSelected] = useState<string>()
    const year = selected ?? years[years.length - 1]

    if (!data) {
        return error ? <Message>Could not load the grades for {code}. Try again in a moment.</Message> : <Loading className='h-[34rem]' />
    }

    if (!year) {
        return <Message>No grades found for {code}. Check the course code.</Message>
    }

    return (
        <div className='flex flex-col gap-2'>
            {years.length > 8 ? (
                <div className='flex items-center gap-4 text-lg tabular-nums text-login-text/70'>
                    {years[0]}
                    <input
                        type='range'
                        aria-label='Year'
                        aria-valuetext={year}
                        max={years.length - 1}
                        value={years.indexOf(year)}
                        className='h-11 min-w-0 flex-1 cursor-pointer accent-login outline-login focus-visible:outline-2'
                        onChange={(event) => setSelected(years[event.target.valueAsNumber])}
                    />
                    {years[years.length - 1]}
                </div>
            ) : (
                years.length > 1 && (
                    <Tabs label='Year' tabs={Object.fromEntries(years.map((year) => [year, year]))} selected={year} select={setSelected} />
                )
            )}
            <GradeChart grades={grades} selectedYear={year} />
        </div>
    )
}
