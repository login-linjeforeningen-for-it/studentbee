type Activity = { cardId: number; answers: number[] } | { start: number; end: number }

export async function recordActivity(data: Activity): Promise<number | undefined> {
    const kind = 'cardId' in data ? 'score' : 'time'

    for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt) {
            await new Promise((resolve) => setTimeout(resolve, attempt * 1000))
        }

        const response = await fetch(`/api/progress?kind=${kind}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, now: Math.floor(Date.now() / 1000) }),
            keepalive: true
        }).catch(() => null)

        if (response && response.status < 500) {
            return response.status
        }
    }

    console.warn('Could not sync study progress')
}
