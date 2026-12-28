'use client'

import Page from '@components/shared/page'
import { Loading, Message } from '@components/shared/status'
import useScoreboard from '@hooks/useScoreboard'
import { humanizeTime } from '@utils/time'

export default function Scoreboard() {
    const { rows, failed, more, end } = useScoreboard()

    return (
        <Page title='Scoreboard'>
            {failed && (
                <div role='alert' className='mb-4'>
                    <Message>
                        {rows ? 'Could not update the scores. Trying again soon.' : 'Could not load the scoreboard. Trying again soon.'}
                    </Message>
                </div>
            )}
            {!rows ? (
                !failed && <Loading className='h-[36rem]' />
            ) : !rows.length ? (
                <Message>The scoreboard is empty.</Message>
            ) : (
                <table className='w-full table-fixed border-separate border-spacing-y-1 text-left'>
                    <thead className='text-login-text/70'>
                        <tr>
                            <th className='w-16 px-4 py-2 sm:w-24 sm:px-6 font-medium'>Rank</th>
                            <th className='px-2 py-2 font-medium'>Name</th>
                            <th className='w-28 px-2 max-sm:hidden sm:w-40 py-2 text-right font-medium'>Time</th>
                            <th className='w-20 py-2 pr-4 sm:w-32 sm:pr-6 text-right font-medium'>Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(({ rank, name, time, score }, index) => (
                            <tr
                                key={index}
                                className={`tabular-nums *:panel *:not-first:rounded-l-none *:not-last:rounded-r-none ${rank <= 3 ? '*:py-5 text-xl' : '*:py-3'}`}
                            >
                                <td className={`px-4 sm:px-6 ${rank <= 3 ? 'text-login' : 'text-login-text/60'}`}>{rank}</td>
                                <td className='max-w-0 truncate px-2' title={name}>
                                    {name}
                                </td>
                                <td className='px-2 text-right text-base max-sm:hidden text-login-text/70'>{humanizeTime(time)}</td>
                                <td className='pr-4 text-right font-semibold sm:pr-6'>{score}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {more && <div ref={end} className='h-px' />}
        </Page>
    )
}
