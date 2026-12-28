import type { FastifyRequest } from 'fastify'
import config from '#constants'

const { USERINFO_URL } = config

type CheckTokenResponse = {
    valid: boolean
    userInfo?: {
        sub: string
        name: string
        email: string
    }
    error?: string
    status?: number
}

export default async function checkToken(req: FastifyRequest): Promise<CheckTokenResponse> {
    const authHeader = req.headers['authorization']

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return {
            valid: false,
            error: 'Missing or invalid Authorization header'
        }
    }

    const token = authHeader.split(' ')[1]

    try {
        const userInfoRes = await fetch(USERINFO_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal: AbortSignal.timeout(5000)
        })

        if (!userInfoRes.ok) {
            return {
                valid: false,
                error: 'Unauthorized'
            }
        }

        const userInfo = await userInfoRes.json()

        return {
            valid: true,
            userInfo: userInfo
        }
    } catch (err) {
        req.log.error(err)
        return {
            valid: false,
            error: 'Internal server error',
            status: 500
        }
    }
}
