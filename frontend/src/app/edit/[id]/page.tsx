'use client'

import { use } from 'react'
import CourseEditor from '@components/editor/courseEditor'
import CoursePage from '@components/shared/coursePage'
import Page from '@components/shared/page'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { ApiError, getEditableCourse } from '@utils/api'

export default function EditCourse({ params }: { params: Promise<{ id: string }> }) {
    const code = use(params).id.toUpperCase()
    const { data, error } = useRequest(`edit-${code}`, () => getEditableCourse(code))

    if (data) {
        return <CourseEditor course={data} />
    }

    if (error) {
        const missing = error instanceof ApiError && error.status === 404

        return (
            <Page title={missing ? 'Course not found' : 'Edit course'}>
                <Message>
                    {missing ? `There is no course with the code ${code}.` : 'Could not load this course. Try again in a moment.'}
                </Message>
            </Page>
        )
    }

    return (
        <CoursePage title={`Edit ${code}`} back={`/course/${code}`} backText='Back to course'>
            <div className='mt-2 mb-6 h-12' />
            <Loading className='h-[34rem]' />
        </CoursePage>
    )
}
