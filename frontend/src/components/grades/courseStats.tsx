'use client'

import { useRef, useState } from 'react'
import { ChartColumn, X } from 'lucide-react'
import { getGrades } from '@utils/api'
import GradeResults from './results'

export default function CourseStats({ course }: { course: string }) {
    const dialog = useRef<HTMLDialogElement>(null)
    const [data, setData] = useState<Awaited<ReturnType<typeof getGrades>> | null>(null)

    async function open() {
        dialog.current?.showModal()
        dialog.current?.focus()
        if (Array.isArray(data)) return
        setData(null)
        try {
            setData(await getGrades(course))
        } catch {
            setData({ error: 'Could not load grades' })
        }
    }

    return (
        <>
            <button
                type='button'
                title='Exam statistics'
                aria-label='Exam statistics'
                aria-haspopup='dialog'
                className='grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg
                    text-login-100 hover:bg-login-700 hover:text-login'
                onClick={open}
            >
                <ChartColumn size={18} aria-hidden />
            </button>
            <dialog
                ref={dialog}
                aria-labelledby='stats-title'
                className='m-auto outline-none h-[min(88dvh,42rem)] w-[calc(100%-1.5rem)] max-w-4xl rounded-2xl
                    border border-login-500 bg-login-800 font-sans text-base tracking-normal text-login-50
                    shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm'
                onClick={(event) => {
                    if (event.target === event.currentTarget) dialog.current?.close()
                }}
                onKeyDown={(event) => event.stopPropagation()}
            >
                <div className='flex h-full flex-col gap-3 p-3 sm:p-5'>
                    <header className='flex items-center justify-between gap-2 pl-1'>
                        <h2 id='stats-title' className='font-semibold'>
                            {course} <span className='ml-1 text-sm font-normal text-login-100'>Exam statistics</span>
                        </h2>
                        <button
                            type='button'
                            aria-label='Close statistics'
                            className='grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-login-100
                                outline-none hover:bg-login-600 focus-visible:ring-1 focus-visible:ring-login'
                            onClick={() => dialog.current?.close()}
                        >
                            <X size={18} />
                        </button>
                    </header>
                    <div className='min-h-0 flex-1'>
                        <GradeResults data={data} />
                    </div>
                </div>
            </dialog>
        </>
    )
}
