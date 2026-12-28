import { useState } from 'react'
import { ListChecks, Pencil } from 'lucide-react'
import { toast } from 'uibee/components'
import Button from '@components/shared/button'
import LeaveGuard from '@components/shared/leaveGuard'
import Markdown from '@components/shared/markdown'
import MarkdownEditor from '@components/shared/markdownEditor'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { ApiError, getFile, updateFile } from '@utils/api'
import Files from './files'

export default function Study({ course, file = 'root', toQuestions }: { course: Course; file?: string; toQuestions: () => void }) {
    const { data, error } = useRequest(`file-${course.id}-${file}`, () => getFile(course.id, file))
    const missing = error instanceof ApiError && error.status === 404

    return (
        <div className='grid gap-2 lg:grid-cols-[17rem_minmax(0,1fr)]'>
            <aside className='panel p-4 lg:self-start'>
                <Files courseId={course.id} code={course.code} open={decodeURIComponent(file)} />
            </aside>
            {!data && !error ? (
                <Loading className='h-96' />
            ) : (
                <section className='panel corner min-w-0 p-6 md:p-10'>
                    {data ? (
                        <Notes file={data} />
                    ) : (
                        <div className='pr-12'>
                            <Message>
                                {missing ? 'Pick a file to start reading.' : 'Could not load this file. Try again in a moment.'}
                            </Message>
                        </div>
                    )}
                    {course.learningBased && (
                        <div className='mt-10 flex flex-wrap items-center justify-between gap-4 text-login-text/70'>
                            <p>This exam allows study aids and does not use multiple-choice questions.</p>
                            <Button text='Convert to multiple choice' variant='secondary' icon={<ListChecks />} onClick={toQuestions} />
                        </div>
                    )}
                </section>
            )}
        </div>
    )
}

function Notes({ file }: { file: CourseFile }) {
    const [content, setContent] = useState(file.content)
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(file.content)

    const changed = content !== saved

    async function save() {
        setSaving(true)

        try {
            await updateFile(file.id, content)
            setSaved(content)
            setEditing(false)
        } catch {
            toast.error('Could not save the notes. Check that you are logged in.')
        } finally {
            setSaving(false)
        }
    }

    if (!editing) {
        return (
            <>
                <div className='max-w-[75ch] pr-12 [&_h1.text-lg]:text-login-text/80'>
                    {content.trim() ? <Markdown>{content}</Markdown> : <p className='text-login-text/70'>There are no notes here yet.</p>}
                </div>
                {document.body.dataset.loggedIn === 'true' && (
                    <Button text='Edit notes' variant='secondary' icon={<Pencil />} className='mt-6' onClick={() => setEditing(true)} />
                )}
            </>
        )
    }

    return (
        <>
            {changed && <LeaveGuard />}
            <MarkdownEditor
                label='Notes'
                value={content}
                onChange={setContent}
                placeholder='Start writing in Markdown...'
                className='mt-10 min-h-64'
            />
            <div className='mt-4 flex flex-wrap gap-2'>
                <Button text={saving ? 'Saving…' : 'Save notes'} disabled={!changed || !content.trim() || saving} onClick={save} />
                <Button
                    text={changed ? 'Discard changes' : 'Cancel'}
                    variant='secondary'
                    disabled={saving}
                    onClick={() => {
                        setContent(saved)
                        setEditing(false)
                    }}
                />
            </div>
        </>
    )
}
