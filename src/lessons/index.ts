import type { Lesson } from './types'

// Every folder in src/lessons with an index.ts exporting `lesson` is picked up automatically.
const modules = import.meta.glob<{ lesson: Lesson }>('./*/index.ts', { eager: true })

export const lessons: Lesson[] = Object.values(modules)
  .map((m) => m.lesson)
  .sort((a, b) => a.order - b.order)

export const getLesson = (id: string) => lessons.find((l) => l.id === id)
