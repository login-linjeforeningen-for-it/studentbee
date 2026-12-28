import { useEffect, useRef } from 'react'

type QuizKeys = {
    back: () => void
    skip: () => void
    next: () => void
    move: (step: 1 | -1) => void
    pickPosition: (position: number) => void
}

export default function useQuizKeys(actions: QuizKeys) {
    const latest = useRef(actions)
    latest.current = actions

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target as HTMLElement
            const { back, skip, next, move, pickPosition } = latest.current

            if (event.ctrlKey || event.metaKey || event.altKey || target.matches('input, textarea, select')) {
                return
            }

            const answer = target.closest('[data-answers] button')
            const choosesAnswer = answer?.matches('[data-answers=open] [data-state=idle]')

            if (event.key === 'Enter' && (choosesAnswer || (!answer && target.closest('a, button, summary')))) {
                return
            }

            const key = event.key.toLowerCase()

            if (['enter', 'arrowright', 'd', 'n'].includes(key)) next()
            else if (['arrowleft', 'a', 'b', 'p'].includes(key)) back()
            else if (key === 's') skip()
            else if (key === 'arrowdown') move(1)
            else if (['arrowup', 'w'].includes(key)) move(-1)
            else if (/^\d$/.test(key)) pickPosition(key === '0' ? 9 : Number(key) - 1)
            else return

            event.preventDefault()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])
}
