import config from '@config'
import { NextRequest, NextResponse } from 'next/server'

export async function proxy(req: NextRequest) {
    if (!/^\/(add|edit|profile)/.test(req.nextUrl.pathname)) {
        return NextResponse.next()
    }

    const token = req.cookies.get('access_token')?.value

    if (!token) {
        return NextResponse.redirect(new URL('/login', req.url))
    }

    if (!(await tokenIsValid(token))) {
        return NextResponse.redirect(new URL('/api/auth/logout', req.url))
    }

    return NextResponse.next()
}

async function tokenIsValid(token: string) {
    try {
        const response = await fetch(config.authentik.USERINFO_URL, {
            headers: { Authorization: `Bearer ${token}` }
        })
        return response.ok
    } catch (error) {
        console.error('Could not check the token:', error)
        return false
    }
}
