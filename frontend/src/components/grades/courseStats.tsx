import { useState } from 'react'
import { X } from 'lucide-react'
import Dialog from '@components/shared/dialog'
import { courseTitle } from '@utils/course'
import Grades from './grades'

export default function CourseStats({ course, className }: { course: Course; className: string }) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <button type='button' aria-haspopup='dialog' className={`cursor-pointer ${className}`} onClick={() => setOpen(true)}>
                Exam statistics
            </button>
            {open && (
                <Dialog
                    title={`Exam statistics for ${courseTitle(course)}`}
                    className='max-w-4xl bg-login-800'
                    onClose={() => setOpen(false)}
                >
                    <div className='min-h-[40rem] p-3 md:p-6'>
                        <header className='mb-4 flex items-start justify-between gap-4 pl-1'>
                            <h2 className='pt-1.5 text-2xl text-balance'>
                                {courseTitle(course)} <span className='text-login-text/60'>{course.code}</span>
                            </h2>
                            <button
                                type='button'
                                aria-label='Close exam statistics'
                                className='grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-login-text/80 hover:bg-login-text/10
                                    focus-visible:outline-2 focus-visible:outline-login'
                                onClick={() => setOpen(false)}
                            >
                                <X size={20} />
                            </button>
                        </header>
                        <Grades code={course.code} />
                    </div>
                </Dialog>
            )}
        </>
    )
}
