declare module '*.css'
declare module 'uibee/styles'

type User = {
    userId: string
    email: string
    name: string
    score: number
    time: number
    createdAt: string
    updatedAt: string
}

type ScoreBatch = {
    version: string
    rows: ScoreboardEntry[] | null
}

type ScoreboardEntry = {
    rank: number
    name: string
    score: number
    time: number
}

type CourseSummary = {
    id: number
    name: string
    code: string
    cardCount: number
}

type Course = {
    id: number
    code: string
    name: string
    cards: Card[]
    notes: string
    learningBased: boolean
    createdAt: string
    createdBy: string
    updatedAt: string
    updatedBy: string
}

type Card = {
    id: number
    courseId: number
    question: string
    alternatives: string[]
    answers: number[]
    vote?: boolean | null
    hasVotes?: boolean
    source: string | null
    theme: string | null
    rating: number
    help: string | null
    createdBy: string | null
    createdAt: string
    updatedAt: string
}

type CardComment = {
    id: number
    cardId: number | null
    parentId: number | null
    username: string
    rating: number
    content: string
    createdAt: string
    updatedAt: string
    replies: CardComment[]
    vote: boolean | null
}

type CourseFile = {
    id: number
    name: string
    content: string
    files: CourseFile[]
    parent?: string
}

type GradeRow =
    | { status: object }
    | {
          Årstall: string
          Karakter: string
          'Antall kandidater totalt': string
      }
