import { useState } from 'react'
import { ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react'
import { toast } from 'uibee/components'
import { getCookie } from 'utilbee/utils'
import Markdown from '@components/shared/markdown'
import { voteComment } from '@utils/api'
import { voteValue } from '@utils/quiz'
import CommentForm from './commentForm'

type CommentProps = {
    comment: CardComment
    remove: (comment: CardComment) => void
    reply?: (content: string) => Promise<boolean>
}

export default function Comment({ comment, remove, reply }: CommentProps) {
    const initialVote = voteValue(comment.vote)
    const [vote, setVote] = useState<number>(initialVote)
    const [replying, setReplying] = useState(false)
    const mine = !!comment.username && comment.username === getCookie('user_name')
    const rating = comment.rating - initialVote + vote
    const kind = reply ? 'comment' : 'reply'
    const button =
        'grid size-11 cursor-pointer place-items-center rounded-full hover:bg-login-text/10 focus-visible:outline-2 focus-visible:outline-login'
    const voteButton = `${button} hover:text-login aria-pressed:text-login`

    async function handleVote(up: boolean) {
        if (vote === voteValue(up)) {
            return
        }

        setVote(voteValue(up))

        try {
            await voteComment(comment.id, up)
        } catch {
            setVote(vote)
            toast.error('Could not save your vote. Check that you are logged in.')
        }
    }

    return (
        <div>
            <div className='bg-login-text/5 rounded-md px-5 py-4 mt-2 w-full'>
                <div className={`w-full grid grid-cols-2 text-login-text/60 ${reply ? 'mb-2' : ''}`}>
                    <span className='font-medium'>{mine ? 'You' : comment.username || '(Deleted user)'}</span>
                    <time className='text-right text-sm'>
                        {new Date(comment.createdAt).toLocaleString('nb-NO', { dateStyle: 'short', timeStyle: 'short' })}
                    </time>
                </div>
                <Markdown>{comment.content}</Markdown>
            </div>
            <div className='w-full mt-1 mb-4 flex items-center gap-1 px-5'>
                <span className='text-login-text/70 tabular-nums'>{rating > 0 ? `+${rating}` : rating}</span>
                <button className={voteButton} aria-label={`Upvote ${kind}`} aria-pressed={vote === 1} onClick={() => handleVote(true)}>
                    <ThumbsUp className='size-5' />
                </button>
                <button className={voteButton} aria-label={`Downvote ${kind}`} aria-pressed={vote === -1} onClick={() => handleVote(false)}>
                    <ThumbsDown className='size-5' />
                </button>
                {mine && !comment.replies.length && (
                    <button
                        className={`${button} text-login-text/60 hover:text-red-500`}
                        aria-label={`Delete ${kind}`}
                        onClick={() => remove(comment)}
                    >
                        <Trash2 className='size-5' />
                    </button>
                )}
                {reply && (
                    <button
                        aria-expanded={replying}
                        className='h-11 cursor-pointer rounded-md px-3 text-login-text/70 hover:text-login-text focus-visible:outline-2 focus-visible:outline-login'
                        onClick={() => setReplying(!replying)}
                    >
                        Reply
                    </button>
                )}
            </div>
            {reply && replying && (
                <div className='pl-8'>
                    <CommentForm
                        kind='reply'
                        post={async (content) => {
                            const posted = await reply(content)
                            setReplying(!posted)
                            return posted
                        }}
                    />
                </div>
            )}
            {reply && (
                <div className='pl-8 mt-2'>
                    {comment.replies.map((child) => (
                        <Comment key={child.id} comment={child} remove={remove} />
                    ))}
                </div>
            )}
        </div>
    )
}
