import Link from 'next/link'
import { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import Title from './title'

type CoursePageProps = {
    title: string
    back: string
    backText: string
    children: ReactNode
}

export default function CoursePage({ title, back, backText, children }: CoursePageProps) {
    return (
        <div className='mx-auto w-full max-w-[76rem] px-4 pt-4 pb-10 md:pt-8 800px:px-8'>
            <Title>{title}</Title>
            <Link href={back} className='-ml-1 flex w-fit items-center gap-1 text-login-text/70 transition-colors hover:text-login-text'>
                <ChevronLeft size={18} className='text-login' aria-hidden='true' />
                {backText}
            </Link>
            {children}
        </div>
    )
}
