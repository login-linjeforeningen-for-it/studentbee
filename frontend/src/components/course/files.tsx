import Link from 'next/link'
import { ReactNode, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'uibee/components'
import ConfirmDialog from '@components/shared/confirmDialog'
import useRequest from '@hooks/useRequest'
import { deleteFile, getFiles, postFile } from '@utils/api'

const link = 'block px-2 py-1.5 font-medium text-login-text/80 transition-colors aria-[current]:text-login'
const row = 'group flex items-center justify-between rounded-md pr-2 transition-colors hover:bg-login-text/10'
const reveal = 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100'
const action =
    'grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-login-text/60 transition-colors hover:bg-login-text/10'

export default function Files({ courseId, code, open }: { courseId: number; code: string; open: string }) {
    const router = useRouter()
    const { data: files = [], error, reload } = useRequest(`files-${courseId}`, () => getFiles(courseId), true)
    const [adding, setAdding] = useState<string>()
    const [deleting, setDeleting] = useState<CourseFile>()

    async function add(name: string, parent?: string) {
        try {
            await postFile({ courseId, name, parent })
            setAdding(undefined)
            await reload()
        } catch {
            toast.error('Could not add the file. Check that you are logged in.')
        }
    }

    async function remove({ id, name }: CourseFile) {
        await deleteFile(id)
        setDeleting(undefined)

        if (name === open) {
            router.push(`/course/${code}/study`)
        }

        await reload()
    }

    function toggle(name: string) {
        setAdding(adding === name ? undefined : name)
    }

    function renderFile(file: CourseFile): ReactNode {
        return (
            <div key={file.id}>
                <div className={row}>
                    <Link
                        href={`/course/${code}/files/${encodeURIComponent(file.name)}`}
                        aria-current={file.name === open ? 'page' : undefined}
                        className={`${link} min-w-0 flex-1 truncate`}
                    >
                        {file.name}
                    </Link>
                    <div className={`flex transition-opacity ${reveal}`}>
                        <button className={`${action} text-lg hover:text-login-text`} title='Add file' onClick={() => toggle(file.name)}>
                            +
                        </button>
                        <button
                            className={`${action} hover:text-red-400 light:hover:text-red-700`}
                            title='Delete file'
                            onClick={() => setDeleting(file)}
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
                <div className='ml-3 border-l border-login-text/10 pl-1'>
                    {file.files.map(renderFile)}
                    {adding === file.name && <NameForm placeholder='Subfile name...' add={(name) => add(name, file.name)} />}
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className='flex flex-col gap-0.5 border-b border-login-text/10 pb-2'>
                {code === 'IDATG2204' && (
                    <Link href='https://sql-practice.com' target='_blank' className={`${link} rounded-md hover:bg-login-text/10`}>
                        SQL practice
                    </Link>
                )}
                <div className={row}>
                    <Link href={`/course/${code}/study`} aria-current={open === 'root' ? 'page' : undefined} className={`${link} flex-1`}>
                        Study notes
                    </Link>
                    <button
                        className={`${action} text-lg hover:text-login-text ${reveal}`}
                        aria-label='Add file'
                        onClick={() => toggle('root')}
                    >
                        +
                    </button>
                </div>
                {adding === 'root' && <NameForm placeholder='New file name...' add={add} />}
            </div>
            <div className='noscroll mt-2 overflow-auto'>
                {error && !files.length && <p className='px-2 text-sm text-login-text/70'>Could not load the files.</p>}
                {files.filter((file) => file.name !== 'root').map(renderFile)}
            </div>
            {deleting && (
                <ConfirmDialog
                    title={`Delete ${deleting.name}?`}
                    description='This removes the file and its notes for everyone.'
                    confirmText='Delete file'
                    onConfirm={() => remove(deleting)}
                    onClose={() => setDeleting(undefined)}
                />
            )}
        </div>
    )
}

function NameForm({ placeholder, add }: { placeholder: string; add: (name: string) => void }) {
    return (
        <form
            className='mt-2 flex items-center gap-2 rounded-md border border-login-text/15 bg-login-text/3 p-2'
            onSubmit={(event) => {
                event.preventDefault()
                add(String(new FormData(event.currentTarget).get('name')).trim())
            }}
        >
            <input
                name='name'
                aria-label='File name'
                maxLength={20}
                required
                autoFocus
                placeholder={placeholder}
                className='min-w-0 flex-1 border-b border-login-text/15 bg-transparent px-1 py-0.5 text-sm text-login-text/70 outline-hidden
                    placeholder-login-text/60'
            />
            <button className='cursor-pointer rounded-md bg-login-text/10 px-2 py-1 text-xs font-bold'>Add</button>
        </form>
    )
}
