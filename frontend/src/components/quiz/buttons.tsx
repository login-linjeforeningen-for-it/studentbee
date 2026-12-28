import { ArrowLeft, Eye, RotateCcw } from 'lucide-react'
import Button from '@components/shared/button'

type ButtonsProps = {
    first: boolean
    done: boolean
    canRetry: boolean
    canCheck: boolean
    status: string
    back: () => void
    skip: () => void
    next: () => void
    retry: () => void
    reveal: () => void
}

export default function Buttons({ first, done, canRetry, canCheck, status, back, skip, next, retry, reveal }: ButtonsProps) {
    const button = `h-12 cursor-pointer rounded-md text-login-text/80 transition-colors hover:text-login-text focus-visible:outline-2
        focus-visible:outline-login`
    const textButton = `${button} inline-flex items-center gap-2 px-1.5 text-sm hover:bg-login-text/7 sm:px-4`

    return (
        <div className='panel sticky bottom-0 z-10 mt-4 flex flex-wrap items-center gap-1 py-3 sm:mt-8 sm:gap-2'>
            <button
                type='button'
                title='Previous question'
                aria-label='Previous question'
                disabled={first}
                className={`${button} grid w-11 shrink-0 place-items-center bg-login-text/7 hover:bg-login-text/12 disabled:pointer-events-none sm:w-12
                    disabled:opacity-40`}
                onClick={back}
            >
                <ArrowLeft size={20} aria-hidden='true' />
            </button>
            <p
                aria-live='polite'
                className='font-medium text-login-text/80 max-sm:order-first max-sm:min-h-10 max-sm:basis-full max-sm:content-center max-sm:text-sm
                    sm:ml-2 sm:min-w-0 sm:flex-1'
            >
                {status}
            </p>
            {!done && (
                <button type='button' className={textButton} onClick={reveal}>
                    <Eye className='max-sm:hidden' size={18} aria-hidden='true' />
                    <span>
                        Reveal
                        <span className='max-sm:sr-only'> answer</span>
                    </span>
                </button>
            )}
            {canRetry && (
                <button type='button' className={textButton} onClick={retry}>
                    <RotateCcw className='max-sm:hidden' size={18} aria-hidden='true' />
                    Try again
                </button>
            )}
            <Button
                text={done ? 'Next question' : canCheck ? 'Check answer' : 'Skip'}
                variant={done || canCheck ? 'primary' : 'secondary'}
                className='text-base! px-1! max-sm:flex-1 sm:w-44'
                onClick={done || canCheck ? next : skip}
            />
        </div>
    )
}
