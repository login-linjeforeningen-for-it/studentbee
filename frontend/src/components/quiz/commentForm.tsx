import { useState } from 'react'
import { Button } from 'uibee/components'
import MarkdownEditor from '@components/shared/markdownEditor'

export default function CommentForm({ kind, post }: { kind: 'comment' | 'reply'; post: (content: string) => Promise<boolean> }) {
    const [content, setContent] = useState('')
    const [posting, setPosting] = useState(false)

    async function submit() {
        setPosting(true)

        if (await post(content)) {
            setContent('')
        }

        setPosting(false)
    }

    return (
        <div className='mt-4'>
            <MarkdownEditor
                label={`Write a ${kind}`}
                value={content}
                onChange={setContent}
                placeholder={`Write a ${kind}...`}
                className='min-h-24'
            />
            <Button
                text={`Post ${kind}`}
                variant='secondary'
                className='mt-2 ml-auto h-11!'
                disabled={!content.trim() || posting}
                onClick={submit}
            />
        </div>
    )
}
