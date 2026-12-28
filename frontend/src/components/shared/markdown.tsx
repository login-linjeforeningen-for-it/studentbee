import { MarkdownRender } from 'uibee/components'

export default function Markdown({ children }: { children: string }) {
    return (
        <div className='h-full wrap-break-word'>
            <MarkdownRender MDstr={children} />
        </div>
    )
}
