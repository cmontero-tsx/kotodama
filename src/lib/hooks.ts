import { useEffect, useMemo, useState } from 'react'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { readiness, studyPlan } from './plan'
import { useProgress } from './progress'
import { dueCount, taskIndex } from './tasks'

/** All graded tasks, keyed by SRS card (built once). A key missing from here is retired or practice-only. */
export const INDEX = taskIndex(lessons)

export function useNow(ms = 60_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

/** Core cards due for review (optionally only those matching `only`, which must be stable) */
export function useDue(only?: (key: string) => boolean) {
  const { p } = useProgress()
  const now = useNow()
  return useMemo(() => dueCount(INDEX, p, now, only), [p, now, only])
}

/** What to do next (see studyPlan). Without a lesson it plans for the lesson you're on. */
export function useStudyPlan(lesson?: Lesson) {
  const { p } = useProgress()
  const now = useNow()
  return useMemo(() => studyPlan(lessons, INDEX, p, now, lesson), [p, now, lesson])
}

export function useReadiness(L: Lesson) {
  const { p } = useProgress()
  const now = useNow()
  return useMemo(() => readiness(L, lessons, INDEX, p, now), [L, p, now])
}
