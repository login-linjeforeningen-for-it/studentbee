import CourseClient from '@parent/src/components/course/courseClient'
import CourseList from '@parent/src/components/root/courses'
import SelectCourseList from '@parent/src/components/list/list'
import { getCourseByCode } from '@utils/api'
import { getCourses } from '@utils/api'
import { getFile } from '@utils/fetchClient'
import { notFound } from 'next/navigation'

export default async function Course(props: { params: Promise<{ id?: string[] }> }) {
    const params = await props.params
    const id = Array.isArray(params?.id) ? params.id[0] : params?.id

    if (!id) {
        return <SelectCourseList />
    }

    const idArray = Array.isArray(params?.id) ? params.id : []
    const IDasString = idArray[1] || '1'
    const current = Number(IDasString) - 1
    const courses = await getCourses()
    if (!('error' in courses) && !courses.some((course) => course.code === id.toUpperCase())) {
        notFound()
    }

    const course = await getCourseByCode(id)
    const file = !('error' in course) ? await getFile(course.id, idArray[2] || 'root') : null

    return (
        <div className='grid grid-cols-10 grid-rows-1 gap-2 w-full h-[calc(100dvh-var(--h-navbar)-1rem)]'>
            <div className='hidden md:grid! rounded-lg col-span-3 sm:col-span-2 min-h-0'>
                <CourseList />
            </div>
            <div className='col-span-full md:col-span-8 h-full overflow-auto grid place-items-center w-full gap-2'>
                <CourseClient
                    course={'error' in course ? null : course}
                    id={id}
                    current={current}
                    courseId={'error' in course ? null : course.id}
                    fileId={typeof file === 'string' || !file ? null : file.id}
                    fileContent={typeof file === 'string' || !file ? [] : file.content.split('\n')}
                />
            </div>
        </div>
    )
}
