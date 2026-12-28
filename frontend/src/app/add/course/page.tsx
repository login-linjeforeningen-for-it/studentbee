'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'uibee/components'
import Button from '@components/shared/button'
import Page from '@components/shared/page'
import { getCourses, postCourse } from '@utils/api'

export default function AddCourse() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [code, setCode] = useState('')
    const [name, setName] = useState('')
    const [existing, setExisting] = useState('')

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setLoading(true)

        try {
            if ((await getCourses()).some((course) => course.code === code)) {
                setExisting(code)
                return
            }

            await postCourse({ code, name })
            toast.success('Course added. Now add the first questions.')
            router.push(`/edit/${code}`)
        } catch (error) {
            toast.error((error as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Page title='Add course'>
            <form
                onSubmit={handleSubmit}
                className='panel corner grid gap-x-6 gap-y-4 p-6 pt-14 md:grid-cols-[14rem_minmax(0,1fr)] md:p-10 md:pr-28'
            >
                <label>
                    <span className='mb-2 block'>Course code</span>
                    <input
                        value={code}
                        onChange={(event) => {
                            setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                            setExisting('')
                        }}
                        maxLength={10}
                        placeholder='PROG1001'
                        autoComplete='off'
                        spellCheck={false}
                        required
                        className='field h-12'
                    />
                </label>
                <label>
                    <span className='mb-2 block'>Course name</span>
                    <input
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        maxLength={100}
                        placeholder='Grunnleggende programmering'
                        autoComplete='off'
                        required
                        className='field h-12'
                    />
                </label>
                {existing && (
                    <p role='alert' className='md:col-span-2'>
                        {existing} already exists.{' '}
                        <Link href={`/course/${existing}`} className='text-login underline'>
                            Open {existing}
                        </Link>
                    </p>
                )}
                <Button type='submit' text={loading ? 'Adding…' : 'Add course'} className='mt-2 px-6! md:col-span-2' disabled={loading} />
            </form>
        </Page>
    )
}
