import { Check, X } from 'lucide-react'

type AlternativesProps = {
    alternatives: string[]
    answers: number[]
    order: number[]
    selected: number[]
    revealed: boolean
    done: boolean
    pick: (index: number) => void
}

const styles = {
    right: 'bg-login-text/7 ring-1 ring-inset ring-green-500/50 light:ring-green-700/50',
    missed: 'bg-login-text/4 outline-2 -outline-offset-2 outline-dashed outline-green-500/60 light:outline-green-700/60',
    wrong: 'bg-login-text/4 text-login-text/60 ring-1 ring-inset ring-red-400/40 light:ring-red-700/40',
    selected: 'bg-login/15 ring-2 ring-login ring-inset',
    rest: 'bg-login-text/4 text-login-text/60',
    idle: 'bg-login-text/7 hover:bg-login-text/12'
}

export default function Alternatives({ alternatives, answers, order, selected, revealed, done, pick }: AlternativesProps) {
    function getState(index: number) {
        const picked = selected.includes(index)

        if (!done) {
            return picked ? 'selected' : 'idle'
        }

        if (answers.includes(index)) {
            return picked || revealed ? 'right' : 'missed'
        }

        return picked && !revealed ? 'wrong' : 'rest'
    }

    return (
        <div data-answers={done ? 'done' : 'open'} className='grid gap-2'>
            {order.map((index, position) => {
                const state = getState(index)

                return (
                    <button
                        key={index}
                        type='button'
                        data-state={state}
                        aria-pressed={selected.includes(index)}
                        onClick={() => pick(index)}
                        className={`flex min-h-14 w-full scroll-my-24 cursor-pointer items-center gap-4 rounded-md px-5 py-3 text-left transition-colors
                            duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-login ${styles[state]}`}
                    >
                        <span className='grid w-5 shrink-0 place-items-center tabular-nums'>
                            {state === 'right' ? (
                                <Check size={20} className='text-green-500 light:text-green-700' aria-label='Correct' />
                            ) : state === 'wrong' ? (
                                <X size={20} className='text-red-400 light:text-red-700' aria-label='Wrong' />
                            ) : (
                                position + 1
                            )}
                        </span>
                        <span className='min-w-0 flex-1 break-words'>{alternatives[index]}</span>
                        {state === 'missed' && (
                            <span className='shrink-0 text-sm text-green-500 light:text-green-700'>
                                {answers.length > 1 ? 'You missed this' : 'Correct answer'}
                            </span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}
