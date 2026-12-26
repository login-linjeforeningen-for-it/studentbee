import seed from '../../../data/grade-codes.json'

const day = 24 * 60 * 60 * 1000
let codes = seed
let started = false

async function refresh() {
    let delay = day
    try {
        const response = await fetch('https://dbh-data.dataporten-api.no/Tabeller/hentJSONTabellData', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(12000),
            body: JSON.stringify({
                tabell_id: 308,
                api_versjon: 1,
                statuslinje: 'J',
                begrensning: '50000',
                kodetekst: 'J',
                desimal_separator: '.',
                groupBy: ['Emnekode'],
                sortBy: ['Emnekode'],
                filter: [{ variabel: 'Institusjonskode', selection: { filter: 'item', values: ['1150'] } }]
            })
        })
        if (!response.ok) throw new Error('Grade catalog unavailable')

        const [header, ...rows] = await response.json()
        if (header.status.returkode !== 0 || !rows.length) throw new Error('Grade catalog unavailable')
        if (rows.length !== header.status.antall) throw new Error('Incomplete grade catalog')
        codes = rows.map(({ Emnekode }: { Emnekode: string }) => Emnekode.replace(/-1$/, ''))
    } catch (error) {
        console.error('Grade catalog refresh failed', error)
        delay = 15 * 60 * 1000
    }
    setTimeout(refresh, delay).unref()
}

export function getGradeCatalog() {
    if (!started) {
        started = true
        void refresh()
    }
    return codes
}
