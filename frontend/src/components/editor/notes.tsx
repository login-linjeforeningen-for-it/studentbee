import { ChangeEvent, useRef } from 'react'
import { FileUp } from 'lucide-react'
import { toast } from 'uibee/components'
import Button from '@components/shared/button'

export default function Notes({ notes, setNotes }: { notes: string; setNotes: (notes: string) => void }) {
    const fileInput = useRef<HTMLInputElement>(null)

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        event.target.value = ''

        if (!file) {
            return
        }

        try {
            const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs')
            GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString()
            const pdf = await getDocument({ data: await file.arrayBuffer() }).promise
            const pages: string[] = []

            for (let number = 1; number <= pdf.numPages; number++) {
                const page = await pdf.getPage(number)
                const { items } = await page.getTextContent()
                pages.push(items.map((item) => ('str' in item ? item.str : '')).join('\n'))
            }

            setNotes([notes, ...pages].filter(Boolean).join('\n'))
        } catch {
            toast.error('Could not read that PDF.')
        }
    }

    return (
        <div className='panel flex min-h-0 flex-1 flex-col gap-4 p-5'>
            <textarea
                aria-label='Notes'
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className='min-h-0 w-full flex-1 resize-none bg-transparent leading-relaxed outline-hidden placeholder:text-login-text/60'
                placeholder='Paste an old exam or your own notes here, and write questions from them on the left.'
            />
            <input type='file' accept='.pdf' ref={fileInput} hidden onChange={upload} />
            <Button text='Add text from a PDF' icon={<FileUp />} variant='secondary' onClick={() => fileInput.current?.click()} />
        </div>
    )
}
