import { useEffect, useMemo, useState } from 'react'
import { lessons } from '../lessons'
import { useProgress } from './progress'
import { dueCount, taskIndex } from './tasks'

/** All tasks, keyed by SRS card (built once) */
export const INDEX = taskIndex(lessons)

export function useNow(ms = 60_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

export function useDue() {
  const { p } = useProgress()
  const now = useNow()
  return useMemo(() => dueCount(INDEX, p, now), [p, now])
}
