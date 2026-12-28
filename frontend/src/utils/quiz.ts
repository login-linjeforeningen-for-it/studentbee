export function isSolved(tried: number[], answers: number[]) {
    if (answers.length <= 1) {
        return tried.includes(answers[0])
    }

    return tried.length === answers.length && answers.every((answer) => tried.includes(answer))
}

export function moveSelection(order: number[], last: number | undefined, step: 1 | -1) {
    const position = last === undefined ? -1 : order.indexOf(last)

    if (position === -1) {
        return step === 1 ? order[0] : order[order.length - 1]
    }

    return order[(position + step + order.length) % order.length]
}

export function shuffle(length: number) {
    const order = Array.from({ length }, (_, index) => index)

    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
    }

    return order
}

export function voteValue(vote?: boolean | null) {
    return vote === true ? 1 : vote === false ? -1 : 0
}
