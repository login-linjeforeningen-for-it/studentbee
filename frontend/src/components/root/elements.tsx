import FadingText from '../list/fadingText'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

type ElementsProps = {
    id?: string
    current?: number
    course: Course
}

type QuestionsProps = {
    cards: Card[]
    current?: number
    id?: string
}

export default function Elements({ id, current, course }: ElementsProps) {
    const cards = course.cards
    const help = cards[current ?? 0]?.help

    function Help() {
        if (help) {
            return (
                <div className='w-full h-full bg-login-900 rounded-2xl p-6 overflow-auto noscroll border border-login-800 shadow-sm'>
                    <h1 className='text-xl font-bold text-login-100 mb-4'>Info</h1>
                    <div className='w-full text-login-300 leading-relaxed'>{help}</div>
                </div>
            )
        }

        return null
    }

    return (
        <div className='hidden xl:inline-flex! [contain:size] flex-col w-full rounded-lg col-span-2 overflow-hidden'>
            <Help />
            <div className='w-full h-full min-h-0 rounded-lg'>
                <GetQuestions cards={cards} current={current} id={id} />
            </div>
        </div>
    )
}

// Gets all the course questions
function GetQuestions({ cards, current, id }: QuestionsProps) {
    const router = useRouter()
    const activeQuestion = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const question = activeQuestion.current
        if (!question) {
            return
        }

        function centerOnArrow(event: KeyboardEvent) {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
                return
            }

            if (
                event.target instanceof HTMLElement &&
                !event.target.isContentEditable &&
                !event.target.matches('input, textarea, select')
            ) {
                question?.scrollIntoView({ block: 'center' })
            }
        }

        question.scrollIntoView({ block: 'center' })
        window.addEventListener('keydown', centerOnArrow)
        return () => window.removeEventListener('keydown', centerOnArrow)
    }, [current, id])

    if (!cards.length) {
        return
    }

    return (
        <div className='flex h-full flex-col gap-2'>
            <h1 className='sr-only'>Questions</h1>
            <div className='flex min-h-0 flex-col gap-2 overflow-y-auto noscroll'>
                {cards.map((card, i) => {
                    const index = i + 1
                    const isActive = current === i

                    return (
                        <button
                            onClick={() => router.push(`/course/${id}/${index}`)}
                            key={card.id}
                            ref={isActive ? activeQuestion : null}
                            className={`
                                group relative w-full shrink-0 px-4 py-3 cursor-pointer rounded-xl flex items-center transition-all duration-200
                                ${
                                    isActive
                                        ? `bg-login-800 pl-5 shadow-md before:absolute before:inset-y-0 before:left-0
                                           before:w-3 before:rounded-l-xl before:border-l-4 before:border-l-login`
                                        : 'bg-login-900/50 hover:bg-login-800/80 hover:pl-5'
                                }
                            `}
                        >
                            <div className='flex justify-between w-full items-center gap-2'>
                                <FadingText
                                    className={`text-sm text-left flex-1 ${
                                        isActive ? 'text-login-50 font-medium' : 'text-login-300 group-hover:text-login-100'
                                    }`}
                                >
                                    {card.question}
                                </FadingText>
                                <span className={`text-xs font-mono shrink-0 text-right ${isActive ? 'text-login' : 'text-login-500'}`}>
                                    {index}
                                </span>
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
