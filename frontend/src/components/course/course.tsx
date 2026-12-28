'use client'

import Link from 'next/link'
import { ReactNode, useState } from 'react'
import { notFound, useRouter } from 'next/navigation'
import { toast } from 'uibee/components'
import CourseStats from '@components/grades/courseStats'
import Quiz from '@components/quiz/quiz'
import Progress from '@components/quiz/progress'
import Button from '@components/shared/button'
import ConfirmDialog from '@components/shared/confirmDialog'
import CoursePage from '@components/shared/coursePage'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { ApiError, getCourse, setLearningBased } from '@utils/api'
import { courseTitle } from '@utils/course'
import { getSolved, saveSolved } from '@utils/progress'
import Study from './study'

type CourseProps = {
    id: string
    view?: string
    file?: string
}

export default function Course({ id, view, file }: CourseProps) {
    const { data, error, reload } = useRequest(`course-${id}`, () => getCourse(id), true)

    if (data) {
        return <LoadedCourse course={data} reload={reload} id={id} view={view} file={file} />
    }

    if (error instanceof ApiError && error.status === 404) {
        notFound()
    }

    return (
        <CoursePage title={id} back='/course' backText='All courses'>
            <div className='mt-2 mb-6 h-9 md:h-10' />
            {error ? <Message>Could not load this course. Try again in a moment.</Message> : <Loading className='h-[34rem]' />}
        </CoursePage>
    )
}

function LoadedCourse({ course, reload, id, view, file }: CourseProps & { course: Course; reload: () => Promise<void> }) {
    const router = useRouter()
    const { cards } = course
    const [solved, setSolved] = useState(() => getSolved(id).filter((question) => cards.some((card) => card.question === question)))
    const [returning] = useState(solved.length > 0)
    const [startingOver, setStartingOver] = useState(false)
    const current = Number(view ?? 1) - 1
    const study = course.learningBased || view === 'study' || view === 'files'
    const firstUnsolved = cards.findIndex((card) => !solved.includes(card.question))

    function updateSolved(updated: string[]) {
        setSolved(updated)
        saveSolved(id, updated)
    }

    async function changeLearningBased(learningBased: boolean) {
        try {
            await setLearningBased(course.id, learningBased)
            await reload()

            if (!learningBased) {
                router.push(`/course/${id}/1`)
            }
        } catch {
            toast.error('Could not change the course. Check that you are logged in.')
        }
    }

    if (study) {
        return (
            <Page course={course} study>
                <Study course={course} file={file} toQuestions={() => changeLearningBased(false)} />
            </Page>
        )
    }

    if (!cards.length) {
        return (
            <Page course={course}>
                <div className='panel corner p-6 md:p-10'>
                    <h2 className='pr-16 text-3xl'>There are no questions here yet</h2>
                    <p className='mt-2 text-login-text/70'>
                        Add the first ones, or switch to study notes if the exam does not use multiple choice.
                    </p>
                    <div className='mt-6 flex flex-wrap gap-2'>
                        <Button text='Add questions' className='px-6!' path={`/edit/${course.code}`} />
                        <Button text='Use study notes' variant='secondary' onClick={() => changeLearningBased(true)} />
                    </div>
                </div>
            </Page>
        )
    }

    const entering = !view && returning

    if (entering || !cards[current]) {
        return (
            <Page course={course}>
                <div className='panel corner p-6 md:p-10'>
                    <h2 className='pr-16 text-3xl'>
                        You solved {solved.length} of {cards.length} questions
                    </h2>
                    <p className='mt-2 text-login-text/70'>
                        {firstUnsolved === -1
                            ? 'That is all of them.'
                            : entering
                              ? 'Continue where you left off, or start over.'
                              : 'The ones you skipped or got wrong are still open.'}
                    </p>
                    <div className='mt-6 flex flex-wrap gap-2'>
                        {firstUnsolved !== -1 && (
                            <Button
                                text={entering ? 'Continue' : 'Continue with the rest'}
                                className='px-6!'
                                path={`/course/${id}/${firstUnsolved + 1}`}
                            />
                        )}
                        <Button
                            text='Start over'
                            variant={firstUnsolved === -1 ? 'primary' : 'secondary'}
                            onClick={() => setStartingOver(true)}
                        />
                        <Button text='See exam statistics' variant='secondary' path={`/grades/${course.code}`} />
                    </div>
                </div>
                {startingOver && (
                    <ConfirmDialog
                        title={`Start over in ${courseTitle(course)}?`}
                        description='This clears your progress in this course. Your score is kept.'
                        confirmText='Start over'
                        danger={false}
                        onConfirm={() => {
                            updateSolved([])
                            router.push(`/course/${id}/1`)
                        }}
                        onClose={() => setStartingOver(false)}
                    />
                )}
            </Page>
        )
    }

    return (
        <Page course={course}>
            <div className='grid gap-10 lg:grid-cols-[minmax(0,1fr)_18.5rem]'>
                <div className='min-w-0'>
                    <Quiz
                        key={`${cards[current].id}-${cards[current].updatedAt}`}
                        id={id}
                        current={current}
                        cards={cards}
                        alreadySolved={solved.includes(cards[current].question)}
                        markSolved={(question) => updateSolved([...new Set([...solved, question])])}
                    />
                </div>
                <Progress id={id} current={current} cards={cards} solved={solved} />
            </div>
        </Page>
    )
}

function Page({ course, study, children }: { course: Course; study?: boolean; children: ReactNode }) {
    const action = 'text-login-text/70 transition-colors hover:text-login-text'

    return (
        <CoursePage title={study ? `${courseTitle(course)} notes` : courseTitle(course)} back='/course' backText='All courses'>
            <header className='mt-2 mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2'>
                <div>
                    {courseTitle(course) !== course.code && <p className='text-login-text/70'>{course.code}</p>}
                    <h1 className='text-3xl text-balance md:text-4xl'>{courseTitle(course)}</h1>
                </div>
                <div className='flex gap-5'>
                    {study ? (
                        course.cards.length > 0 &&
                        !course.learningBased && (
                            <Link href={`/course/${course.code}/1`} className={action}>
                                Questions
                            </Link>
                        )
                    ) : (
                        <Link href={`/course/${course.code}/study`} className={action}>
                            Study notes
                        </Link>
                    )}
                    <CourseStats course={course} className={action} />
                    <Link href={`/edit/${course.code}`} prefetch={false} className={action}>
                        Edit
                    </Link>
                </div>
            </header>
            {children}
        </CoursePage>
    )
}
