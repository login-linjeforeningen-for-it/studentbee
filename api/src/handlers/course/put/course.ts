import type { FastifyReply, FastifyRequest } from 'fastify'
import { runInTransaction } from '#db'

export default async function putCourse(req: FastifyRequest, res: FastifyReply): Promise<void> {
    const { id } = (req.params as { id: string }) ?? {}
    type Card = {
        id?: number
        question: string
        alternatives: string[]
        answers: string[]
        theme?: string | null
        source?: string | null
        help?: string | null
    }
    const { cards, notes } = (req.body as { cards: Card[]; notes: string }) ?? {}
    let current = ''

    try {
        if (!id || !req.user?.id) {
            return res.status(400).send({ error: 'Course ID is required.' })
        }

        const userId = req.user.id

        if (!Array.isArray(cards) || typeof notes !== 'string') {
            return res.status(400).send({ error: 'Cards and notes are required.' })
        }

        const updatedCourse = await runInTransaction(async (client) => {
            const result = await client.query(
                `
                UPDATE courses
                SET
                    notes = $1,
                    updated_by = $2,
                    updated_at = NOW()
                WHERE id = $3
                RETURNING id;
                `,
                [notes, userId, id]
            )

            if (result.rowCount === 0) {
                return null
            }

            const rootFileUpdate = await client.query(
                `
                UPDATE files
                SET content = $1, updated_by = $2, updated_at = NOW()
                WHERE course_id = $3
                  AND name = 'root'
                  AND parent IS NULL
                RETURNING id;
                `,
                [notes, userId, id]
            )

            if (rootFileUpdate.rowCount === 0) {
                await client.query(
                    `
                    INSERT INTO files (
                        name,
                        content,
                        course_id,
                        created_by,
                        updated_by
                    ) VALUES ('root', $1, $2, $3, $3);
                    `,
                    [notes, id, userId]
                )
            }

            const existing = await client.query('UPDATE cards SET question = gen_random_uuid() WHERE course_id = $1 RETURNING id', [id])
            const missing = new Set(existing.rows.map((row) => row.id))

            for (const { id: cardId, question, alternatives, answers, theme, source, help } of cards) {
                current = question
                const values = [question, alternatives, answers, theme ?? null, source ?? null, help ?? null, userId, id]

                if (missing.delete(cardId)) {
                    await client.query(
                        `
                        UPDATE cards
                        SET
                            question = $1,
                            alternatives = $2,
                            answers = $3,
                            theme = $4,
                            source = $5,
                            help = $6,
                            updated_by = $7,
                            updated_at = NOW()
                        WHERE course_id = $8 AND id = $9;
                        `,
                        [...values, cardId]
                    )
                } else {
                    await client.query(
                        `
                        INSERT INTO cards (
                            question,
                            alternatives,
                            answers,
                            theme,
                            source,
                            help,
                            created_by,
                            updated_by,
                            course_id
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8);
                        `,
                        values
                    )
                }
            }

            await client.query('DELETE FROM cards WHERE course_id = $1 AND id = ANY($2)', [id, [...missing]])

            return result.rows[0]
        })

        if (!updatedCourse) {
            return res.status(404).send({ error: 'Course not found' })
        }

        return res.status(200).send({ id: updatedCourse.id })
    } catch (error) {
        console.error(`Error occured while editing course ${id}`)
        console.log(`The input was { "cards": ${JSON.stringify(cards)}, "notes": ${notes} }`)

        if ((error as { constraint?: string }).constraint === 'cards_question_key') {
            return res.status(409).send({ error: `This question already exists: "${current}"` })
        }

        return res.status(500).send({ error: 'Could not save the course.' })
    }
}
