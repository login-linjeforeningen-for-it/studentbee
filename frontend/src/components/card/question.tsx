import { Dispatch, SetStateAction } from 'react'
import { Markdown } from '../editor/editor'
import Alternatives from './alternatives'
import CourseStats from '../grades/courseStats'
import QuestionFooter from './questionFooter'

type QuestionProps = {
    card: Card
    cards: Card[]
    current: number | undefined
    selected: number[]
    attempted: number[]
    remainGreen: number[]
    wait: boolean
    clientVote: 1 | 0 | -1
    comments: CardComment[]
    showComments: boolean
    indexMapping: number[]
    shuffledAlternatives: string[]
    courseId: string
    setAttempted: Dispatch<SetStateAction<number[]>>
    setSelected: Dispatch<SetStateAction<number[]>>
    handleVote: (vote: boolean) => void
    setShowComments: Dispatch<SetStateAction<boolean>>
    showAnswers: () => void
    checkAnswer: (input: number[], next?: boolean) => void
}

export default function Question({
    attempted,
    card,
    cards,
    clientVote,
    courseId,
    current,
    remainGreen,
    selected,
    showComments,
    comments,
    wait,
    checkAnswer,
    handleVote,
    setSelected,
    setAttempted,
    setShowComments,
    showAnswers,
    indexMapping,
    shuffledAlternatives
}: QuestionProps) {
    return (
        <div
            className={`w-full min-h-0 flex-1 bg-login-900 rounded-2xl px-6
            pt-6 pb-4 md:px-8 md:pt-8 flex flex-col shadow-sm border
            border-login-800/50`}
        >
            <div className='relative w-full min-h-0 flex-1 overflow-auto mb-2 noscroll flex flex-col gap-2'>
                <div className='flex justify-between items-center gap-2 w-full pb-4 border-b border-login-800/50'>
                    <span
                        className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full border
                        ${
                            card.answers.length > 1
                                ? 'bg-login-800 text-login-100 border-login-700'
                                : 'bg-login-950 text-login-400 border-login-800'
                        }`}
                    >
                        {card.answers.length > 1 ? 'Multiple Choice' : 'Question'}
                    </span>
                    <div className='flex min-w-0 items-center gap-2 font-mono text-xs tracking-wide text-login-400'>
                        {card.source && <span className='truncate'>{card.source}</span>}
                        <span className='shrink-0'>
                            <span className='text-login-200'>{(current ?? 0) + 1}</span> / {cards.length}
                        </span>
                        <CourseStats course={courseId} />
                    </div>
                </div>

                <div className='max-h-[45%] shrink-0 overflow-y-auto noscroll'>
                    {card.answers.length > 1 && <h1 className='text-login-400 text-sm mb-2 italic'>Select all correct answers</h1>}

                    <div
                        className='text-lg leading-relaxed text-login-200 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-login-50
                        [&_h1]:mb-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-login-50 [&_h2]:mb-3 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc
                        [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_strong]:text-login-50 [&_strong]:font-bold
                        [&_code]:bg-login-950 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-login-100
                        [&_code]:font-mono [&_code]:text-sm [&_pre]:bg-login-950 [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto
                        [&_pre]:mb-4 [&_a]:text-blue-400 [&_a]:underline hover:[&_a]:text-blue-300'
                    >
                        <Markdown displayEditor={false} handleDisplayEditor={() => {}} markdown={card.question} />
                    </div>
                </div>
                <div key={card.id} className='min-h-16 flex-1 overflow-y-auto noscroll'>
                    <Alternatives
                        selected={selected}
                        attempted={attempted}
                        answers={card.answers}
                        remainGreen={remainGreen}
                        wait={wait}
                        setSelected={setSelected}
                        checkAnswer={checkAnswer}
                        setAttempted={setAttempted}
                        indexMapping={indexMapping}
                        shuffledAlternatives={shuffledAlternatives}
                    />
                </div>
            </div>
            <QuestionFooter
                card={card}
                clientVote={clientVote}
                showComments={showComments}
                comments={comments}
                remainGreen={remainGreen}
                handleVote={handleVote}
                setShowComments={setShowComments}
                showAnswers={showAnswers}
            />
        </div>
    )
}
