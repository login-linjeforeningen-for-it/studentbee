import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react'
import { toast } from 'uibee/components'
import { getCookie } from 'utilbee/utils'
import ConfirmDialog from '@components/shared/confirmDialog'
import { deleteComment, postComment } from '@utils/api'
import { scrollBehavior } from '@utils/scroll'
import Comment from './comment'
import CommentForm from './commentForm'

type CommentsProps = {
    cardId: number
    comments: CardComment[]
    count: number
    setComments: Dispatch<SetStateAction<CardComment[]>>
}

export default function Comments({ cardId, comments, count, setComments }: CommentsProps) {
    const panel = useRef<HTMLElement>(null)
    const [deleting, setDeleting] = useState<CardComment>()

    useEffect(() => {
        panel.current?.scrollIntoView({ behavior: scrollBehavior() })
    }, [])

    async function post(content: string, parent?: number) {
        try {
            const { id } = await postComment({ cardId, content, parent })
            const now = new Date().toISOString()
            const comment: CardComment = {
                id,
                cardId,
                parentId: parent ?? null,
                username: getCookie('user_name') || '',
                content,
                createdAt: now,
                updatedAt: now,
                replies: [],
                rating: 0,
                vote: null
            }

            setComments((prev) =>
                parent
                    ? prev.map((other) => (other.id === parent ? { ...other, replies: [...other.replies, comment] } : other))
                    : [...prev, comment]
            )
            return true
        } catch {
            toast.error(`Could not post the ${parent ? 'reply' : 'comment'}. Check that you are logged in.`)
            return false
        }
    }

    async function remove({ id }: CardComment) {
        await deleteComment(id)
        setDeleting(undefined)
        setComments((prev) =>
            prev
                .filter((comment) => comment.id !== id)
                .map((comment) => ({ ...comment, replies: comment.replies.filter((reply) => reply.id !== id) }))
        )
    }

    return (
        <section ref={panel} className='panel mt-2 scroll-mt-20 p-5 md:p-10'>
            <h2 className='mb-4 text-2xl'>Comments ({count})</h2>
            {comments.map((comment) => (
                <Comment key={comment.id} comment={comment} remove={setDeleting} reply={(content) => post(content, comment.id)} />
            ))}
            <CommentForm kind='comment' post={post} />
            {deleting && (
                <ConfirmDialog
                    title={`Delete this ${deleting.parentId ? 'reply' : 'comment'}?`}
                    description='This cannot be undone.'
                    confirmText='Delete'
                    onConfirm={() => remove(deleting)}
                    onClose={() => setDeleting(undefined)}
                />
            )}
        </section>
    )
}
