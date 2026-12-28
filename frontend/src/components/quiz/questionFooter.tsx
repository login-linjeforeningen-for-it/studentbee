import { MessagesSquare, ThumbsDown, ThumbsUp } from 'lucide-react'

type QuestionFooterProps = {
    card: Card
    handleVote: (vote: boolean) => void
    showComments: boolean
    toggleComments: () => void
    commentCount: number
}

export default function QuestionFooter({ card, handleVote, showComments, toggleComments, commentCount }: QuestionFooterProps) {
    const button = `h-11 cursor-pointer rounded-full text-login-text/80 transition-colors hover:bg-login-text/10 focus-visible:outline-2
        focus-visible:outline-login`
    const voteButton = `${button} grid w-11 place-items-center hover:text-login aria-pressed:text-login`
    const hasVotes = card.rating !== 0 || card.hasVotes || card.vote != null

    return (
        <div className='-mx-3 flex items-center justify-between border-t border-login-text/15 py-2 max-sm:pt-1'>
            <div className='flex items-center' role='group' aria-label='Question rating'>
                <button
                    type='button'
                    title='Upvote'
                    aria-label='Upvote'
                    aria-pressed={card.vote === true}
                    className={voteButton}
                    onClick={() => handleVote(true)}
                >
                    <ThumbsUp size={18} aria-hidden='true' />
                </button>
                {hasVotes && <span className='text-login-text/60 tabular-nums'>{card.rating > 0 ? `+${card.rating}` : card.rating}</span>}
                <button
                    type='button'
                    title='Downvote'
                    aria-label='Downvote'
                    aria-pressed={card.vote === false}
                    className={voteButton}
                    onClick={() => handleVote(false)}
                >
                    <ThumbsDown size={18} aria-hidden='true' />
                </button>
            </div>
            <button
                type='button'
                aria-expanded={showComments}
                className={`${button} inline-flex items-center gap-2 px-3 text-sm tabular-nums aria-expanded:bg-login/10 aria-expanded:text-login`}
                onClick={toggleComments}
            >
                <MessagesSquare size={20} aria-hidden='true' />
                Comments {commentCount > 0 && <span>{commentCount}</span>}
            </button>
        </div>
    )
}
