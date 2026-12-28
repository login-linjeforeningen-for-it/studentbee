import config from '@config'
import { getCookie } from 'utilbee/utils'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number
    ) {
        super(message)
    }
}

async function request<T = { id: number }>(method: Method, path: string, data?: object): Promise<T> {
    const token = getCookie('access_token')
    const response = await fetch(`${config.url.BROWSER_API}${path}`, {
        method,
        headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
            ...(data && { 'Content-Type': 'application/json' })
        },
        body: data && JSON.stringify(data),
        signal: method === 'GET' ? AbortSignal.timeout(15_000) : undefined
    })
    const body = await response.json().catch(() => null)

    if (!response.ok) {
        throw new ApiError(body?.error || `Request failed with status ${response.status}`, response.status)
    }

    return body
}

export const getUser = () => request<User>('GET', '/user')
export const deleteUser = () => request('DELETE', '/user')

export async function getScoreboard(limit: number, versions: string[]): Promise<ScoreBatch[]> {
    const query = new URLSearchParams({ limit: String(limit), versions: versions.join(',') })
    return request<ScoreBatch[]>('GET', `/scoreboard?${query}`)
}

export const getCourses = () => request<CourseSummary[]>('GET', '/courses')
export const getCourse = (code: string) => request<Course>('GET', `/course/code/${code}`)
export async function getEditableCourse(code: string): Promise<Course> {
    const course = await getCourse(code)

    try {
        return { ...course, notes: (await getFile(course.id, 'root')).content }
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            return course
        }

        throw error
    }
}
export const postCourse = (data: { code: string; name: string }) => request('POST', '/course', data)
export const updateCourse = (course: Course) => request('PUT', `/course/${course.id}`, course)
export const deleteCourse = (id: number) => request('DELETE', `/course/${id}`)
export const setLearningBased = (courseId: number, learningBased: boolean) => request('PUT', '/learningBased', { courseId, learningBased })
export const getGrades = (code: string) => request<GradeRow[]>('GET', `/grades/${encodeURIComponent(code)}`)
export async function getGradeCodes(): Promise<string[]> {
    const response = await fetch('/api/grade-codes', { signal: AbortSignal.timeout(15_000) })

    if (!response.ok) {
        throw new ApiError('Could not load the course codes', response.status)
    }

    return response.json()
}

export const getFiles = (courseId: number) => request<CourseFile[]>('GET', `/files/${courseId}`)
export const getFile = (courseId: number, name: string) =>
    request<CourseFile>('GET', `/file/course/${courseId}/${encodeURIComponent(name)}`)
export const postFile = (data: { courseId: number; name: string; parent?: string }) => request('POST', '/file', data)
export const updateFile = (id: number, content: string) => request('PUT', '/file', { id, content })
export const deleteFile = (id: number) => request('DELETE', `/file/${id}`)

export const voteCard = (cardId: number, vote: boolean) => request('POST', '/vote/card', { cardId, vote })
export const getComments = (cardId: number) => request<CardComment[]>('GET', `/comments/${cardId}`)
export const postComment = (data: { cardId: number; content: string; parent?: number }) => request('POST', '/comment', data)
export const deleteComment = (commentId: number) => request('DELETE', '/comment', { commentId })
export const voteComment = (commentId: number, vote: boolean) => request('POST', '/vote/comment', { commentId, vote })
