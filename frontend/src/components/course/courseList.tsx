'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import config from '@config'
import Button from '@components/shared/button'
import Page from '@components/shared/page'
import PanelLink from '@components/shared/panelLink'
import SearchField from '@components/shared/searchField'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { getCourses } from '@utils/api'
import { courseTitle } from '@utils/course'
import { getLastCourse, getSolved } from '@utils/progress'

export default function CourseList({ isEdit }: { isEdit?: boolean }) {
    const { data: courses, error } = useRequest('courses', getCourses, true)

    return (
        <Page title={isEdit ? 'Edit courses' : 'Courses'}>
            {courses ? (
                <Tiles courses={courses} isEdit={isEdit} />
            ) : error ? (
                <Message>Could not load the courses. Try again in a moment.</Message>
            ) : (
                <Loading className='h-dvh' />
            )}
            <Link
                className='mt-8 block w-fit text-sm text-login-text/60 hover:text-login-text'
                target='_blank'
                href={`${config.url.GITLAB_URL}/tekkom/web/beehive/exam.login.no/-/tags/${config.version}`}
            >
                v{config.version}
            </Link>
        </Page>
    )
}

function Tiles({ courses, isEdit }: { courses: CourseSummary[]; isEdit?: boolean }) {
    const [query, setQuery] = useState('')
    const solved = useMemo(
        () => Object.fromEntries(courses.map(({ code, cardCount }) => [code, Math.min(getSolved(code).length, cardCount)])),
        [courses]
    )
    const lastCode = getLastCourse()
    const last = isEdit ? undefined : courses.find((course) => course.code === lastCode && course.cardCount)
    const search = query.trim().toLowerCase()
    const visible = courses
        .filter((course) => `${course.code} ${course.name}`.toLowerCase().includes(search))
        .sort((a, b) => Number(!a.cardCount) - Number(!b.cardCount))

    return (
        <>
            {!last && !isEdit && <p className='mb-8 text-lg text-login-text/70'>Practise old exam questions, course by course.</p>}
            {last && (
                <section className='panel corner mb-10 flex flex-wrap items-center justify-between gap-6 p-6 md:p-10 md:pr-28'>
                    <div className='min-w-0 max-md:pr-16'>
                        <h2 className='text-3xl text-balance md:text-4xl'>{courseTitle(last)}</h2>
                        <p className='mt-2 text-lg tabular-nums text-login-text/70'>
                            You have solved {solved[last.code]} of {last.cardCount} questions.
                        </p>
                    </div>
                    <Button text='Continue' path={`/course/${last.code}`} className='px-8!' />
                </section>
            )}
            <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
                <SearchField
                    label='Find a course'
                    placeholder='Find a course by name or code'
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <Button text='Add course' icon={<Plus />} path='/add/course' variant='secondary' />
            </div>
            <ul className='grid gap-2 md:grid-cols-2'>
                {visible.map((course) => (
                    <li key={course.id}>
                        <PanelLink
                            href={`${isEdit ? '/edit' : '/course'}/${course.code}`}
                            className={`gap-x-6 gap-y-1 py-5 max-sm:flex-col sm:items-center ${course.cardCount ? '' : 'text-login-text/60'}`}
                        >
                            <span className='min-w-0'>
                                <span className='block text-xl leading-snug text-balance'>{courseTitle(course)}</span>
                                {courseTitle(course) !== course.code && (
                                    <span className='mt-1 block text-login-text/60'>{course.code}</span>
                                )}
                            </span>
                            <span className='shrink-0 sm:text-right tabular-nums text-login-text/70'>
                                {!course.cardCount ? (
                                    'No questions'
                                ) : !isEdit && solved[course.code] ? (
                                    <span className='text-login'>
                                        {solved[course.code]} of {course.cardCount} solved
                                    </span>
                                ) : (
                                    `${course.cardCount} question${course.cardCount === 1 ? '' : 's'}`
                                )}
                            </span>
                        </PanelLink>
                    </li>
                ))}
            </ul>
            {!visible.length && (
                <p className='py-6 text-lg text-login-text/70'>
                    {courses.length ? `No course matches "${query.trim()}".` : 'There are no courses yet.'}
                </p>
            )}
        </>
    )
}
