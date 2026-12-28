export function countGrades(rows: GradeRow[]) {
    const years: Record<string, Record<string, number>> = {}

    for (const row of rows) {
        if (!('Årstall' in row)) {
            continue
        }

        const count = Number(row['Antall kandidater totalt'])

        if (count > 0 && /^[A-H]$/.test(row.Karakter)) {
            const grades = (years[row.Årstall] ??= { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0 })
            grades[row.Karakter] += count
        }
    }

    return years
}

export function searchCourses(courses: Pick<CourseSummary, 'code' | 'name'>[], codes: string[], search: string) {
    const known = new Set(courses.map(({ code }) => code))
    const others = codes.filter((code) => code.includes(search) && !known.has(code))

    return [
        ...courses.filter(({ code, name }) => `${code} ${name}`.toUpperCase().includes(search)),
        ...others.sort((a, b) => Number(b.startsWith(search)) - Number(a.startsWith(search))).map((code) => ({ code, name: code }))
    ]
}
