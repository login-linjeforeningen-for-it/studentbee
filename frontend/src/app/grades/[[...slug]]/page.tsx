'use client'

import { FormEvent, use, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Grades from '@components/grades/grades'
import Button from '@components/shared/button'
import Page from '@components/shared/page'
import PanelLink from '@components/shared/panelLink'
import SearchField from '@components/shared/searchField'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { getCourses, getGradeCodes } from '@utils/api'
import { courseTitle } from '@utils/course'
import { searchCourses } from '@utils/grades'

const limit = 40

export default function ExamStatistics({ params }: { params: Promise<{ slug?: string[] }> }) {
    const code = decodeURIComponent(use(params).slug?.[0] ?? '').toUpperCase()
    const router = useRouter()
    const [query, setQuery] = useState<string>()
    const { data: courses, error } = useRequest('courses', getCourses, true)
    const { data: codes, error: codesError } = useRequest('grade-codes', getGradeCodes, true)
    const search = query?.trim().toUpperCase() ?? ''
    const matches = useMemo(() => (search ? searchCourses(courses ?? [], codes ?? [], search) : []), [courses, codes, search])
    const loading = (!courses && !error) || (!!search && !matches.length && !codes && !codesError)
    const course = courses?.find((course) => course.code === code)

    function submit(event: FormEvent) {
        event.preventDefault()

        if (search) {
            const match = matches.find((course) => course.code === search) ?? matches[0]
            router.push(`/grades/${encodeURIComponent(match?.code ?? search)}`)
            close()
        }
    }

    function close() {
        if (code) {
            setQuery(undefined)
        }
    }

    return (
        <Page title='Exam statistics' tab={code ? `${code} exam statistics` : undefined}>
            <div className='flex flex-col gap-6'>
                <form onSubmit={submit} className='flex gap-2'>
                    <SearchField
                        label='Course name or code'
                        value={query ?? code}
                        autoComplete='off'
                        spellCheck={false}
                        placeholder='Course name or code'
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape' && code) {
                                event.preventDefault()
                                close()
                            }
                        }}
                    />
                    {code && query !== undefined && <Button text='Cancel' variant='secondary' onClick={close} />}
                </form>
                {code && query === undefined ? (
                    <section>
                        <h2 className='mb-6 text-3xl text-balance'>
                            {course && courseTitle(course) !== code && `${courseTitle(course)} `}
                            <span className={course && courseTitle(course) !== code ? 'text-login-text/60' : ''}>{code}</span>
                        </h2>
                        <Grades code={code} />
                    </section>
                ) : loading ? (
                    <Loading className='h-dvh' />
                ) : search ? (
                    <>
                        <Courses courses={matches.slice(0, limit)} pick={close} />
                        <div role='status'>
                            {!matches.length && <Message>No course matches &quot;{query?.trim()}&quot;.</Message>}
                            {matches.length > limit && (
                                <Message>
                                    Showing {limit} of {matches.length} courses. Type more to narrow it down.
                                </Message>
                            )}
                        </div>
                    </>
                ) : courses ? (
                    <>
                        <Message>Search for any NTNU course code{courses.length ? ', or pick one of these courses' : ''}.</Message>
                        <Courses courses={courses} pick={close} />
                    </>
                ) : (
                    <Message>Could not load the courses. You can still search for a course code.</Message>
                )}
            </div>
        </Page>
    )
}

function Courses({ courses, pick }: { courses: Pick<CourseSummary, 'code' | 'name'>[]; pick: () => void }) {
    return (
        <ul className='grid gap-2 md:grid-cols-2'>
            {courses.map((course) => (
                <li key={course.code} onClick={pick}>
                    <PanelLink href={`/grades/${encodeURIComponent(course.code)}`} className='items-baseline gap-6 py-4'>
                        <span className='text-lg'>{courseTitle(course)}</span>
                        {courseTitle(course) !== course.code && <span className='text-login-text/60'>{course.code}</span>}
                    </PanelLink>
                </li>
            ))}
        </ul>
    )
}
