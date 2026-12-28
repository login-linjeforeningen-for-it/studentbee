import Markdown from './markdown'

type MarkdownEditorProps = {
    label: string
    value: string
    onChange: (value: string) => void
    placeholder: string
    className: string
}

export default function MarkdownEditor({ label, value, onChange, placeholder, className }: MarkdownEditorProps) {
    return (
        <div
            className={`grid rounded-md bg-login-text/5 outline-login has-[textarea:focus]:outline-2
                ${value ? 'sm:grid-cols-2' : ''} ${className}`}
        >
            <textarea
                aria-label={label}
                value={value}
                placeholder={placeholder}
                className='field-sizing-content min-w-0 resize-none bg-transparent px-5 py-4 caret-login outline-hidden
                    placeholder:text-login-text/60'
                onChange={(event) => onChange(event.target.value)}
            />
            {value && (
                <div className='min-w-0 border-login-text/15 px-5 py-4 max-sm:border-t sm:border-l'>
                    <p className='mb-1 text-sm text-login-text/70'>Preview</p>
                    <Markdown>{value}</Markdown>
                </div>
            )}
        </div>
    )
}
