import Course from '@components/course/course'
import CourseList from '@components/course/courseList'

export default async function Page({ params }: { params: Promise<{ id?: string[] }> }) {
    const [id, view, file] = (await params).id ?? []

    return id ? <Course id={id.toUpperCase()} view={view} file={file} /> : <CourseList />
}
