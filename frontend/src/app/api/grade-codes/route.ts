import seed from '../../../../data/grade-codes.json'

type CourseRow = { Emnekode: string; 'Antall kandidater totalt': string }

export const revalidate = 86400

async function fetchCodes() {
    const response = await fetch('https://dbh-data.dataporten-api.no/Tabeller/hentJSONTabellData', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12_000),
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
    const [header, ...rows] = (await response.json()) as [{ status: { antall: number } }, ...CourseRow[]]

    if (!rows.length || rows.length !== header.status.antall) {
        throw new Error('Incomplete list of course codes')
    }

    return rows.filter((row) => Number(row['Antall kandidater totalt']) > 0).map(({ Emnekode }) => Emnekode.replace(/^([^-]+)-1$/, '$1'))
}

export async function GET() {
    try {
        return Response.json(await fetchCodes())
    } catch (error) {
        console.error('Could not refresh the course codes:', error)
        return Response.json(seed)
    }
}
