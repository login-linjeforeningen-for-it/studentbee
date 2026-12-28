import { ReactNode } from 'react'
import Markdown from '@components/shared/markdown'
import Alternatives from './alternatives'
import QuestionFooter from './questionFooter'

type QuestionProps = {
    card: Card
    current: number
    total: number
    order: number[]
    selected: number[]
    revealed: boolean
    done: boolean
    commentCount: number
    showComments: boolean
    children: ReactNode
    pick: (index: number) => void
    toggleComments: () => void
    handleVote: (vote: boolean) => void
}

export default function Question({
    card,
    current,
    total,
    order,
    selected,
    revealed,
    done,
    commentCount,
    showComments,
    children,
    pick,
    toggleComments,
    handleVote
}: QuestionProps) {
    return (
        <article className='panel corner px-5 pt-6 pb-3 md:px-10 md:pt-9 md:pb-4'>
            <p className='pr-16 tabular-nums text-login-text/70'>
                Question {current + 1} of {total}
                {card.source && `, ${card.source}`}
            </p>
            <div
                className='mt-4 max-w-[60ch] pr-8 text-xl leading-relaxed font-medium break-words md:text-2xl md:leading-snug [&_h1]:mb-4
                    [&_h1]:text-2xl [&_h2]:mb-3 [&_h2]:text-xl [&_p]:mb-3 [&_p]:text-xl md:[&_p]:text-2xl md:[&_p]:leading-snug [&_p:last-child]:mb-0 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5
                    [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:rounded-sm [&_code]:bg-login-text/8 [&_code]:px-1.5
                    [&_code]:font-mono [&_code]:text-base [&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-login-text/8
                    [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_a]:text-login [&_a]:underline'
            >
                <Markdown>{card.question}</Markdown>
            </div>
            {card.answers.length > 1 && <p className='mt-3 text-login'>Select all correct answers</p>}
            <div className='mt-8'>
                <Alternatives
                    alternatives={card.alternatives}
                    answers={card.answers}
                    order={order}
                    selected={selected}
                    revealed={revealed}
                    done={done}
                    pick={pick}
                />
            </div>
            {card.help && (
                <details className='mt-6'>
                    <summary className='w-fit cursor-pointer text-login-text/80 hover:text-login-text'>Help</summary>
                    <p className='mt-2 max-w-[65ch] leading-relaxed whitespace-pre-line text-login-text/80'>{card.help}</p>
                </details>
            )}
            {children}
            <QuestionFooter
                card={card}
                showComments={showComments}
                commentCount={commentCount}
                handleVote={handleVote}
                toggleComments={toggleComments}
            />
        </article>
    )
}
