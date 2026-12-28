export function getSolved(course: string): string[] {
    try {
        const solved = JSON.parse(localStorage.getItem(`solved-${course}`) || '[]')
        return Array.isArray(solved) ? solved : []
    } catch {
        return []
    }
}

export function saveSolved(course: string, solved: string[]) {
    try {
        localStorage.setItem(`solved-${course}`, JSON.stringify(solved))
        localStorage.setItem('last-course', course)
    } catch {
        return
    }
}

export function getLastCourse() {
    try {
        return localStorage.getItem('last-course')
    } catch {
        return null
    }
}
