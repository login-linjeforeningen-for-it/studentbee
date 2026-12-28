import { Trash2 } from 'lucide-react'

type QuestionListProps = {
    cards: Card[]
    current: number
    saving: boolean
    select: (index: number) => void
    remove: (index: number) => void
}

export default function QuestionList({ cards, current, saving, select, remove }: QuestionListProps) {
    if (!cards.length) {
        return <p className='panel p-6 text-login-text/70'>No questions yet. Write the first one on the left.</p>
    }

    return (
        <ol className='noscroll flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto'>
            {cards.map((card, index) => (
                <li key={index} className='group panel flex shrink-0 items-start transition-colors hover:bg-login-text/10'>
                    <button
                        type='button'
                        disabled={saving}
                        aria-current={index === current || undefined}
                        className='flex min-w-0 flex-1 cursor-pointer gap-4 rounded-md py-4 pl-5 text-left focus-visible:outline-2
                            focus-visible:-outline-offset-2 focus-visible:outline-login aria-current:text-login'
                        onClick={() => select(index)}
                    >
                        <span className='w-[3ch] shrink-0 tabular-nums opacity-90 light:opacity-100'>{index + 1}</span>
                        <span className='line-clamp-2 min-w-0 break-words'>{card.question || 'No question text'}</span>
                    </button>
                    <button
                        type='button'
                        disabled={saving}
                        aria-label={`Delete question ${index + 1}`}
                        className='m-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-md text-login-text/60 opacity-0
                            transition-[color,opacity] group-hover:opacity-100 hover:text-red-500 focus-visible:opacity-100 pointer-coarse:opacity-100'
                        onClick={() => remove(index)}
                    >
                        <Trash2 size={18} />
                    </button>
                </li>
            ))}
        </ol>
    )
}
