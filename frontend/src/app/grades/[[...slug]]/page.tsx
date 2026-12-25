import { getCourses, getGrades } from '@utils/api'
import { getGradeCatalog } from '@components/grades/catalog'
import GradeBrowser from '@components/grades/input'
import GradeResults from '@components/grades/results'
import { PageContainer } from 'uibee/components'

export default async function Grades({ params }: { params: Promise<{ slug?: string[] }> }) {
    const { slug } = await params
    const course = slug?.[0]?.toUpperCase() ?? ''
    const [courses, catalog, data] = await Promise.all([getCourses(), getGradeCatalog(), course ? getGrades(course) : null])

    const names = Object.fromEntries(Array.isArray(courses) ? courses.map((c) => [c.code.toUpperCase(), c.name]) : [])
    const codes = [...new Set([...Object.keys(names), ...catalog])]
    return (
        <PageContainer title='Grades' innerClassName='relative min-w-0 max-sm:[&>h1]:text-3xl'>
            <GradeBrowser key={course} codes={codes} names={names} course={course}>
                <div className='h-[calc(100dvh-16rem)] min-h-[35rem] lg:min-h-[26rem]'>
                    <GradeResults data={data} />
                </div>
            </GradeBrowser>
        </PageContainer>
    )
}
