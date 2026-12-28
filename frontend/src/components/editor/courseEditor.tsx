import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'uibee/components'
import ConfirmDialog from '@components/shared/confirmDialog'
import CoursePage from '@components/shared/coursePage'
import LeaveGuard from '@components/shared/leaveGuard'
import Tabs from '@components/shared/tabs'
import { deleteCourse, getEditableCourse, updateCourse } from '@utils/api'
import { courseTitle } from '@utils/course'
import { scrollBehavior } from '@utils/scroll'
import Header from './header'
import Notes from './notes'
import QuestionForm from './questionForm'
import QuestionList from './questionList'

const emptyCard: Card = {
    id: 0,
    courseId: 0,
    question: '',
    alternatives: [],
    answers: [],
    source: '',
    help: '',
    theme: '',
    rating: 0,
    vote: null,
    createdBy: '',
    createdAt: '',
    updatedAt: ''
}

export default function CourseEditor({ course }: { course: Course }) {
    const [editing, setEditing] = useState(course)
    const [saved, setSaved] = useState(course)
    const [saving, setSaving] = useState(false)
    const [card, setCard] = useState(emptyCard)
    const [editingIndex, setEditingIndex] = useState(-1)
    const [tab, setTab] = useState<'questions' | 'notes'>('questions')
    const [displayDelete, setDisplayDelete] = useState(false)
    const router = useRouter()
    const unsaved = JSON.stringify(editing) !== JSON.stringify(saved)
    const draft =
        JSON.stringify(card) !== JSON.stringify(editingIndex === -1 ? { ...emptyCard, source: card.source } : editing.cards[editingIndex])

    async function handleDelete() {
        await deleteCourse(course.id)
        toast.success('Deleted course.')
        router.push('/edit')
    }

    async function handleSave() {
        setSaving(true)

        try {
            await updateCourse(editing)
            setSaved(editing)
            toast.success('Saved course.')
            await loadSaved()
        } catch (error) {
            toast.error((error as Error).message)
        } finally {
            setSaving(false)
        }
    }

    async function loadSaved() {
        try {
            const fresh = await getEditableCourse(course.code)
            const selected = fresh.cards[editingIndex]
            setSaved(fresh)
            setEditing((prev) => ({ ...fresh, notes: prev.notes === editing.notes ? fresh.notes : prev.notes }))

            if (selected) {
                setCard(({ question, alternatives, answers, theme, source, help }) => ({
                    ...selected,
                    question,
                    alternatives,
                    answers,
                    theme,
                    source,
                    help
                }))
            }
        } catch {
            toast.error('The course is saved, but could not be loaded again. Reload the page before you edit more.')
        }
    }

    function clearCard() {
        setCard({ ...emptyCard, source: editingIndex === -1 ? card.source : '' })
        setEditingIndex(-1)
    }

    function submitCard() {
        setEditing({
            ...editing,
            cards: editingIndex === -1 ? [...editing.cards, card] : editing.cards.map((old, index) => (index === editingIndex ? card : old))
        })
        clearCard()

        if (editingIndex === -1) {
            toast.success('Question added. Save changes to publish it.')
        }
    }

    function removeCard(index: number) {
        setEditing({ ...editing, cards: editing.cards.filter((_, other) => other !== index) })

        if (index === editingIndex) {
            clearCard()
        } else if (index < editingIndex) {
            setEditingIndex(editingIndex - 1)
        }
    }

    function selectCard(index: number) {
        if (draft) {
            toast.error(
                editingIndex === -1
                    ? 'Add or clear the question you are writing first.'
                    : 'Update or cancel the question you are editing first.'
            )
            return
        }

        setCard(editing.cards[index])
        setEditingIndex(index)
        window.scrollTo({ top: 0, behavior: scrollBehavior() })
    }

    return (
        <CoursePage title={`Edit ${courseTitle(course)}`} back={`/course/${course.code}`} backText='Back to course'>
            {(unsaved || draft) && <LeaveGuard />}
            <Header course={course} unsaved={unsaved} saving={saving} handleSave={handleSave} handleDelete={() => setDisplayDelete(true)} />
            <div className='grid items-start gap-2 max-lg:pb-14 lg:grid-cols-[minmax(0,1fr)_25rem]'>
                <QuestionForm
                    key={editingIndex}
                    card={card}
                    setCard={setCard}
                    submit={submitCard}
                    clear={clearCard}
                    draft={draft}
                    saving={saving}
                    number={editingIndex === -1 ? null : editingIndex + 1}
                />
                <aside className='flex h-[34rem] flex-col gap-2 lg:sticky lg:top-20 lg:h-[calc(100dvh-6.5rem)]'>
                    <Tabs
                        label='Show'
                        tabs={{ questions: `Questions (${editing.cards.length})`, notes: 'Notes' }}
                        selected={tab}
                        select={setTab}
                    />
                    {tab === 'questions' ? (
                        <QuestionList
                            cards={editing.cards}
                            current={editingIndex}
                            saving={saving}
                            select={selectCard}
                            remove={removeCard}
                        />
                    ) : (
                        <Notes notes={editing.notes ?? ''} setNotes={(notes) => setEditing((prev) => ({ ...prev, notes }))} />
                    )}
                </aside>
            </div>
            {displayDelete && (
                <ConfirmDialog
                    title={`Delete ${course.code}?`}
                    description='This also deletes every question and comment in the course.'
                    confirmText='Delete course'
                    onConfirm={handleDelete}
                    onClose={() => setDisplayDelete(false)}
                />
            )}
        </CoursePage>
    )
}
