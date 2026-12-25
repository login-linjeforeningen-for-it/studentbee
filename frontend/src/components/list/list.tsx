import FadingText from './fadingText'
import Link from 'next/link'
import config from '@config'
import { getCourses } from '@utils/api'

export default async function SelectCourseList({ isEdit }: { isEdit?: boolean }) {
    const courses = await getCourses()

    if ('error' in courses) {
        return (
            <div className='w-full h-full grid place-items-center p-6'>
                <div
                    className='bg-login-100/10 backdrop-blur-md border border-login-100/20 rounded-2xl
                    shadow-lg p-8 w-full max-w-md text-center flex flex-col items-center gap-6'
                >
                    <h1 className='text-2xl font-semibold text-login-100/50'>No Courses</h1>
                    <p className='text-gray-300 text-sm px-8'>
                        There are no courses. Add a course, or try again later if you know there are courses.
                    </p>
                    <Link
                        href='/add/course'
                        className='rounded-lg py-1 px-6 bg-login-500 hover:bg-login-400
                            font-semibold transition-colors shadow-md text-login-100'
                    >
                        Add Course
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div
            className='relative flex h-[calc(100dvh-var(--h-navbar)-1rem)] items-center justify-center
                overflow-clip [@media(max-height:650px)]:pb-12'
        >
            <div
                className='bg-login-100/10 backdrop-blur-md border border-login-100/20 rounded-2xl shadow-lg py-3 px-4 w-full
                max-w-2xl text-center flex flex-col items-center gap-4 h-[clamp(16rem,65dvh,30rem)] max-h-full xs:h-120'
            >
                <h1 className='text-center font-semibold pt-2'>Select course</h1>
                <div className='w-full min-h-0 flex-1 rounded-md px-2 overflow-y-auto overscroll-contain noscroll'>
                    <div className='grid grid-cols-[max-content_minmax(0,1fr)_max-content] gap-x-2 gap-y-1'>
                        {courses.map((course) => (
                            <Link
                                href={`${isEdit ? '/edit' : '/course'}/${course.code}`}
                                key={course.id}
                                className='text-2xs md:text-base bg-login-300/10 hover:bg-login-300/20 w-full rounded-md p-1 px-2 md:p-2
                                h-7 md:h-auto col-span-full grid grid-cols-subgrid items-center text-left'
                            >
                                <span className='whitespace-nowrap border-r border-login-100/30 pr-2 text-login-100/80'>{course.code}</span>
                                <FadingText>{course.name}</FadingText>
                                <span className='flex items-center justify-end gap-1 text-login-100/60'>
                                    {course.cardCount}
                                    <span className='sr-only'>{course.cardCount === 1 ? ' card' : ' cards'}</span>
                                    <span
                                        aria-hidden='true'
                                        className="size-4 bg-current opacity-60 [mask:url('/images/icons/cards.svg')_center/contain_no-repeat]"
                                    />
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
                <Link
                    href='/add/course'
                    className={`
                        bg-login-100/10 hover:bg-login-100/20 w-fit text-2xs 
                        px-6 py-0.5 grid place-items-center rounded-lg shadow-lg
                        md:text-base backdrop-blur-md outline outline-login-100/30
                `}
                >
                    Add course
                </Link>
            </div>
            {typeof config.version !== 'undefined' ? (
                <Link
                    className='absolute right-2 bottom-2 bg-[rgba(200,200,200,0.1)] px-[0.6rem] py-[0.4rem]
                        rounded-md text-white tracking-wider font-semibold'
                    target='_blank'
                    href={`${config.url.GITLAB_URL}/tekkom/web/beehive/exam.login.no/-/tags/${config.version}`}
                >
                    v{config.version}
                </Link>
            ) : null}
        </div>
    )
}
