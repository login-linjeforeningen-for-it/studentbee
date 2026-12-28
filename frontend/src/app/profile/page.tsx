'use client'

import { useState } from 'react'
import config from '@config'
import Button from '@components/shared/button'
import ConfirmDialog from '@components/shared/confirmDialog'
import Page from '@components/shared/page'
import { Loading, Message } from '@components/shared/status'
import useRequest from '@hooks/useRequest'
import { deleteUser, getUser } from '@utils/api'
import { humanizeTime } from '@utils/time'

export default function Profile() {
    const { data: user, error } = useRequest('user', getUser)
    const [confirming, setConfirming] = useState(false)

    if (!user) {
        return (
            <Page title='Profile'>
                {error ? <Message>Could not load your profile. Try logging in again.</Message> : <Loading className='h-[26rem]' />}
            </Page>
        )
    }

    const details = [
        ['Score', user.score, 'text-4xl md:text-5xl'],
        ['Time studied', humanizeTime(user.time), 'text-4xl md:text-5xl'],
        ['Email', user.email, 'text-lg'],
        ['Member since', user.createdAt ? new Date(user.createdAt).toLocaleDateString('nb-NO') : 'Unknown', 'text-lg']
    ]

    return (
        <Page title={user.name} tab='Profile'>
            <section className='panel corner p-6 md:p-10'>
                <dl className='grid gap-x-10 gap-y-8 pr-12 sm:grid-cols-2 md:gap-y-10'>
                    {details.map(([label, value, size]) => (
                        <div key={label} className='min-w-0'>
                            <dt className='text-login-text/70'>{label}</dt>
                            <dd className={`mt-1 truncate tabular-nums ${size}`}>{value}</dd>
                        </div>
                    ))}
                </dl>
                <div className='mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-login-text/15 pt-6'>
                    <div>
                        <h2>Delete account</h2>
                        <p className='text-login-text/70'>This removes your account and cannot be undone.</p>
                    </div>
                    <Button
                        text='Delete account'
                        variant='secondary'
                        className='text-red-300! light:text-red-700!'
                        onClick={() => setConfirming(true)}
                    />
                </div>
            </section>
            {confirming && (
                <ConfirmDialog
                    title='Delete your account?'
                    description='Your score and time studied are removed with it. This cannot be undone.'
                    confirmText='Delete my account'
                    onConfirm={async () => {
                        await deleteUser()
                        window.location.assign(config.authPath.logout)
                    }}
                    onClose={() => setConfirming(false)}
                />
            )}
        </Page>
    )
}
