import { ReactNode } from 'react'
import { Check, Trash2 } from 'lucide-react'
import Button from '@components/shared/button'
import Markdown from '@components/shared/markdown'

type QuestionFormProps = {
    card: Card
    setCard: (card: Card) => void
    submit: () => void
    clear: () => void
    draft: boolean
    saving: boolean
    number: number | null
}

export default function QuestionForm({ card, setCard, submit, clear, draft, saving, number }: QuestionFormProps) {
    const { alternatives, answers } = card
    const rows = alternatives.length < 10 ? [...alternatives, ''] : alternatives
    const missing = !card.question.trim()
        ? 'Write a question first.'
        : alternatives.length < 2
          ? 'Add at least two answers.'
          : alternatives.some((alternative) => !alternative.trim())
            ? 'Fill in or delete the empty answer.'
            : !answers.length
              ? 'Mark the correct answer.'
              : null

    function setAlternative(index: number, text: string) {
        setCard({ ...card, alternatives: Object.assign([...alternatives], { [index]: text }) })
    }

    function toggleAnswer(index: number) {
        setCard({
            ...card,
            answers: answers.includes(index) ? answers.filter((answer) => answer !== index) : [...answers, index].sort((a, b) => a - b)
        })
    }

    function removeAlternative(index: number) {
        setCard({
            ...card,
            alternatives: alternatives.filter((_, other) => other !== index),
            answers: answers.filter((answer) => answer !== index).map((answer) => (answer > index ? answer - 1 : answer))
        })
    }

    return (
        <section className='panel corner flex flex-col gap-8 p-6 md:p-10'>
            <h2 className='pr-16 text-2xl'>{number ? `Question ${number}` : 'New question'}</h2>
            <Field label='Question'>
                <textarea
                    rows={3}
                    value={card.question}
                    onChange={(event) => setCard({ ...card, question: event.target.value })}
                    placeholder='You can use Markdown'
                    className='field py-3 field-sizing-content resize-none text-lg'
                />
            </Field>
            {/[*_`#$[\]|]|\n/.test(card.question) && (
                <div>
                    <h3 className='mb-2 text-login-text/70'>Preview</h3>
                    <Markdown>{card.question}</Markdown>
                </div>
            )}
            <fieldset>
                <legend className='mb-2'>
                    Answers <span className='text-login-text/70'>(tick the correct ones)</span>
                </legend>
                <div className='grid gap-2'>
                    {rows.map((text, index) => {
                        const exists = index < alternatives.length

                        return (
                            <div key={index} className='flex items-center gap-2'>
                                <button
                                    type='button'
                                    role='checkbox'
                                    aria-checked={answers.includes(index)}
                                    aria-label={`Answer ${index + 1} is correct`}
                                    disabled={!exists}
                                    className='grid size-12 shrink-0 cursor-pointer place-items-center rounded-md bg-login-text/7 text-transparent outline-login
                                        transition-colors hover:text-login-text/50 focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50
                                        aria-checked:text-green-500 light:aria-checked:text-green-700'
                                    onClick={() => toggleAnswer(index)}
                                >
                                    <Check size={22} />
                                </button>
                                <textarea
                                    rows={1}
                                    value={text}
                                    aria-label={`Answer ${index + 1}`}
                                    onChange={(event) => setAlternative(index, event.target.value)}
                                    placeholder={exists ? 'Empty answer' : 'Add an answer'}
                                    className='field py-3 field-sizing-content min-w-0 resize-none'
                                />
                                <button
                                    type='button'
                                    aria-label={`Delete answer ${index + 1}`}
                                    disabled={!exists}
                                    className='grid size-10 shrink-0 cursor-pointer place-items-center rounded-md text-login-text/60 outline-login
                                        transition-colors hover:text-red-500 focus-visible:outline-2 disabled:invisible'
                                    onClick={() => removeAlternative(index)}
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        )
                    })}
                </div>
            </fieldset>
            <div className='grid gap-6 sm:grid-cols-2'>
                <Field label='Source' optional>
                    <input
                        type='text'
                        value={card.source ?? ''}
                        onChange={(event) => setCard({ ...card, source: event.target.value })}
                        placeholder='Exam 2025'
                        className='field py-3'
                    />
                </Field>
                <Field label='Theme' optional>
                    <input
                        type='text'
                        value={card.theme ?? ''}
                        onChange={(event) => setCard({ ...card, theme: event.target.value })}
                        placeholder='Networking'
                        className='field py-3'
                    />
                </Field>
            </div>
            <Field label='Help text' optional>
                <textarea
                    rows={2}
                    value={card.help ?? ''}
                    onChange={(event) => setCard({ ...card, help: event.target.value })}
                    placeholder='A hint for students who get stuck'
                    className='field py-3 field-sizing-content resize-none'
                />
            </Field>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-3'>
                <Button
                    text={number ? 'Update question' : 'Add question'}
                    variant={missing || !draft ? 'secondary' : 'primary'}
                    className='px-6! text-base!'
                    disabled={!!missing || !draft || saving}
                    onClick={submit}
                />
                {(draft || number) && <Button text={number ? 'Cancel' : 'Clear'} variant='secondary' disabled={saving} onClick={clear} />}
                {draft && missing && <p className='text-login-text/70'>{missing}</p>}
            </div>
        </section>
    )
}

function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
    return (
        <label className='block'>
            <span className='mb-2 block'>
                {label} {optional && <span className='text-login-text/70'>(optional)</span>}
            </span>
            {children}
        </label>
    )
}
