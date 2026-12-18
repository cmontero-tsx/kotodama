import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { emptyProgress, merge, normalize, type Progress, type Settings } from '../../shared/progress'
import { lessons } from '../lessons'
import { migrate } from './migrate'
import { recordAnswer } from './srs'

const KEY = 'kotodama-progress-v1'

/** What gets uploaded: everything except cards derived by migration (each device recomputes those itself) */
const shareable = (p: Progress): Progress => ({ ...p, srs: Object.fromEntries(Object.entries(p.srs).filter(([, c]) => !c.m)) })

function load(): Progress {
  try {
    return migrate(normalize(JSON.parse(localStorage.getItem(KEY) ?? 'null')), lessons)
  } catch {
    return emptyProgress()
  }
}

/** local = no server (e.g. Access not configured yet), signed-out = Access session expired */
export type SyncState = 'syncing' | 'ok' | 'offline' | 'signed-out' | 'local'

type Updater = (fn: (p: Progress) => Progress) => void
interface Ctx {
  p: Progress
  update: Updater
  answer: (key: string, correct: boolean) => void
  setSettings: (s: Partial<Settings>) => void
  sync: SyncState
  email: string | null
  syncNow: () => void
}
const ProgressCtx = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState(load)
  const [sync, setSync] = useState<SyncState>('syncing')
  const [email, setEmail] = useState<string | null>(null)
  const latest = useRef(p)
  const dirty = useRef(false)
  const inFlight = useRef(false)

  const update: Updater = useCallback((fn) => {
    dirty.current = true
    setP(fn)
  }, [])

  // One request syncs both ways: the server merges our copy into its copy and returns the union.
  const syncNow = useCallback(async (keepalive = false) => {
    if (inFlight.current && !keepalive) return
    inFlight.current = true
    dirty.current = false
    try {
      const body = JSON.stringify(shareable(latest.current))
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
        keepalive: keepalive && body.length < 60_000,
        redirect: 'manual', // an expired Access session redirects to the login page
      })
      if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) {
        dirty.current = true
        setSync(res.status === 401 ? 'local' : 'signed-out')
        return
      }
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { email: string; progress: unknown }
      setEmail(data.email)
      setP((prev) => migrate(merge(prev, normalize(data.progress)), lessons))
      setSync('ok')
    } catch {
      dirty.current = true
      setSync(navigator.onLine ? 'local' : 'offline')
    } finally {
      inFlight.current = false
    }
  }, [])

  useEffect(() => {
    latest.current = p
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      /* storage unavailable: progress lives in memory + server */
    }
    if (!dirty.current) return
    const t = setTimeout(() => syncNow(), 2000)
    return () => clearTimeout(t)
  }, [p, syncNow])

  // Sync when the app opens or returns to the foreground; flush when it's hidden.
  useEffect(() => {
    syncNow()
    const onVis = () => (document.visibilityState === 'visible' ? syncNow() : dirty.current && syncNow(true))
    const onOnline = () => syncNow()
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('online', onOnline)
    }
  }, [syncNow])

  const answer = useCallback((key: string, correct: boolean) => update((prev) => recordAnswer(prev, key, correct)), [update])
  const setSettings = useCallback(
    (s: Partial<Settings>) => update((prev) => ({ ...prev, settings: { ...prev.settings, ...s, t: Date.now() } })),
    [update],
  )

  return (
    <ProgressCtx value={{ p, update, answer, setSettings, sync, email, syncNow: () => void syncNow() }}>{children}</ProgressCtx>
  )
}

export function useProgress() {
  const ctx = useContext(ProgressCtx)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}

export const useSettings = () => useProgress().p.settings
