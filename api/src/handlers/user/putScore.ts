import type { FastifyReply, FastifyRequest } from 'fastify'
import run from '#db'

type Submission = { cardId: number; answers: number[] }

export default async function putUserScore(req: FastifyRequest, res: FastifyReply) {
    const { cardId, answers } = (req.body as Submission) ?? {}
    if (
        !Number.isInteger(cardId) ||
        cardId < 1 ||
        cardId > 2147483647 ||
        !Array.isArray(answers) ||
        !answers.length ||
        new Set(answers).size !== answers.length ||
        !answers.every((index) => Number.isInteger(index) && index >= 0 && index < 2147483647)
    ) {
        return res.status(400).send({ error: 'Invalid answer submission' })
    }

    const result = await run(
        `
        WITH earned AS (
            INSERT INTO card_scores (user_id, card_id)
            SELECT $1, id FROM cards
            WHERE id = $2 AND answers @> $3::int[] AND answers <@ $3::int[]
            ON CONFLICT (user_id, card_id) DO UPDATE
            SET earned_at = EXCLUDED.earned_at
            WHERE card_scores.earned_at <= statement_timestamp() - INTERVAL '1 day'
            RETURNING user_id
        )
        UPDATE users SET score = score + 1, updated_at = NOW()
        FROM earned WHERE users.user_id = earned.user_id
        `,
        [req.user!.id, cardId, answers]
    )

    return res.send({ awarded: result.rowCount === 1 })
}
