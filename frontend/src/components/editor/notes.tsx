import Script from 'next/script'
import { ChangeEvent, useRef } from 'react'
import { FileUp } from 'lucide-react'
import { toast } from 'uibee/components'
import Button from '@components/shared/button'

type Pdf = {
    numPages: number
    getPage: (number: number) => Promise<{ getTextContent: () => Promise<{ items: { str: string }[] }> }>
}

declare global {
    interface Window {
        pdfjsLib: { getDocument: (source: { data: Uint8Array }) => { promise: Promise<Pdf> } }
    }
}

export default function Notes({ notes, setNotes }: { notes: string; setNotes: (notes: string) => void }) {
    const fileInput = useRef<HTMLInputElement>(null)

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        event.target.value = ''

        if (!file) {
            return
        }

        try {
            const data = new Uint8Array(await file.arrayBuffer())
            const pdf = await window.pdfjsLib.getDocument({ data }).promise
            const pages: string[] = []

            for (let number = 1; number <= pdf.numPages; number++) {
                const page = await pdf.getPage(number)
                const { items } = await page.getTextContent()
                pages.push(items.map((item) => item.str).join('\n'))
            }

            setNotes([notes, ...pages].filter(Boolean).join('\n'))
        } catch {
            toast.error('Could not read that PDF.')
        }
    }

    return (
        <div className='panel flex min-h-0 flex-1 flex-col gap-4 p-5'>
            <Script src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.9.359/pdf.min.js' />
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
