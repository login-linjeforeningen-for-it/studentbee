import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'uibee/components'
import useQuizKeys from '@hooks/useQuizKeys'
import { recordActivity } from '@utils/activity'
import { getComments, voteCard } from '@utils/api'
import { isSolved, moveSelection, shuffle, voteValue } from '@utils/quiz'
import Buttons from './buttons'
import Comments from './comments'
import Question from './question'

type QuizProps = {
    id: string
    current: number
    cards: Card[]
    alreadySolved: boolean
    markSolved: (question: string) => void
}

export default function Quiz({ id, current, cards, alreadySolved, markSolved }: QuizProps) {
    const router = useRouter()
    const [voted, setVoted] = useState<Pick<Card, 'vote' | 'rating'>>()
    const card = { ...cards[current], ...voted }
    const [order, setOrder] = useState(() => shuffle(card.alternatives.length))
    const [selected, setSelected] = useState<number[]>(alreadySolved ? card.answers : [])
    const [restored, setRestored] = useState(alreadySolved)
    const [checked, setChecked] = useState(alreadySolved)
    const [revealed, setRevealed] = useState(false)
    const [peeked, setPeeked] = useState(false)
    const [showComments, setShowComments] = useState(false)
    const [comments, setComments] = useState<CardComment[]>([])
    const multiple = card.answers.length > 1
    const solved = checked && isSolved(selected, card.answers)
    const done = revealed || checked
    const commentCount = comments.reduce((sum, comment) => sum + 1 + comment.replies.length, 0)
    const canCheck = !done && selected.length > 0
    const found = selected.filter((index) => card.answers.includes(index)).length
    const status = solved
        ? peeked && !alreadySolved
            ? 'Correct, but not counted because you had seen the answer.'
            : 'Correct'
        : checked
          ? multiple
              ? `Not quite, you found ${found} of ${card.answers.length}`
              : 'Wrong, the correct answer is marked'
          : revealed
            ? 'Answer shown'
            : ''

    useEffect(() => {
        getComments(card.id).then(setComments, () => toast.error('Could not load the comments.'))
    }, [])

    function check(attempt: number[]) {
        setSelected(attempt)
        setChecked(true)

        if (!isSolved(attempt, card.answers)) {
            setPeeked(true)
        } else if (!peeked && !alreadySolved) {
            markSolved(card.question)
            recordActivity({ cardId: card.id, answers: card.answers }).then((status) => {
                if (status === 401 && document.body.dataset.loggedIn === 'true') {
                    toast.error('Your login has expired. Log in again to get points.')
                }
            })
        }
    }

    function pick(index: number) {
        if (done) {
            return
        }

        if (multiple) {
            setSelected(selected.includes(index) ? selected.filter((other) => other !== index) : [...selected, index])
        } else {
            check([index])
        }
    }

    function skip() {
        router.push(`/course/${id}/${current + 1 < cards.length ? current + 2 : 0}`)
    }

    function next() {
        if (done) {
            skip()
        } else if (canCheck) {
            check(selected)
        }
    }

    function retry() {
        setRestored(false)
        setOrder(shuffle(card.alternatives.length))
        setSelected([])
        setChecked(false)
        setRevealed(false)
    }

    function back() {
        if (current > 0) {
            router.push(`/course/${id}/${current}`)
        }
    }

    useQuizKeys({
        back,
        skip,
        next,
        move: (step) => {
            if (done) {
                return
            }

            const buttons = [...document.querySelectorAll<HTMLElement>('[data-answers] button')]
            const focused = order[buttons.indexOf(document.activeElement as HTMLElement)]
            const target = moveSelection(order, multiple ? focused : (selected[0] ?? focused), step)
            buttons[order.indexOf(target)].focus()

            if (!multiple) {
                setSelected([target])
            }
        },
        pickPosition: (position) => {
            if (position < order.length) {
                pick(order[position])
            }
        }
    })

    async function handleVote(vote: boolean) {
        if (card.vote === vote) {
            return
        }

        try {
            await voteCard(card.id, vote)
            setVoted({ vote, rating: card.rating + voteValue(vote) - voteValue(card.vote) })
        } catch {
            toast.error('Could not save your vote. Check that you are logged in.')
        }
    }

    return (
        <>
            <Question
                card={card}
                current={current}
                total={cards.length}
                order={order}
                selected={selected}
                revealed={revealed}
                done={done}
                pick={pick}
                commentCount={commentCount}
                showComments={showComments}
                toggleComments={() => setShowComments(!showComments)}
                handleVote={handleVote}
            >
                <Buttons
                    first={current === 0}
                    done={done}
                    canRetry={done && (restored || !solved)}
                    canCheck={canCheck}
                    status={status}
                    back={back}
                    skip={skip}
                    next={next}
                    retry={retry}
                    reveal={() => {
                        setRevealed(true)
                        setPeeked(true)
                    }}
                />
            </Question>
            {showComments && <Comments cardId={card.id} comments={comments} count={commentCount} setComments={setComments} />}
        </>
    )
}
