import { useEffect, useState } from 'react'
import { GrammarPage } from './components/GrammarPage'
import { Home, LessonsPage } from './components/Home'
import { KanjiPage } from './components/KanjiPage'
import { LessonPage } from './components/LessonPage'
import { Practice, Review } from './components/Practice'
import { SettingsPage } from './components/SettingsPage'
import { VocabPage } from './components/VocabPage'
import { FallingLeaves, InkFilters, Seal } from './components/decor/Decor'
import { getLesson, lessons } from './lessons'
import { useProgress } from './lib/progress'
import { href, useRoute } from './lib/router'
import { useDue } from './lib/hooks'
import { NO_VOICE_EVENT } from './lib/speech'

function useTheme(theme: 'auto' | 'light' | 'dark') {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#12110f' : '#efe8dc')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

export default function App() {
  const route = useRoute()
  const { p } = useProgress()
  useTheme(p.settings.theme)
  const [section, id, sub, subId] = route
  const lesson = section === 'lesson' || section === 'practice' ? getLesson(id) : undefined
  const inSession = section === 'practice' || section === 'review'

  let page
  if (!section) page = <Home />
  else if (section === 'settings') page = <SettingsPage />
  else if (section === 'review') page = <Review />
  else if (section === 'lessons') page = <LessonsPage />
  else if (lesson && section === 'practice') page = <Practice key={route.join('/')} lesson={lesson} mode={sub} set={subId} />
  else if (lesson && sub === 'grammar') page = <GrammarPage key={subId} lesson={lesson} id={subId} />
  else if (lesson && sub === 'vocab') page = <VocabPage lesson={lesson} />
  else if (lesson && sub === 'kanji') page = <KanjiPage lesson={lesson} />
  else if (lesson) page = <LessonPage lesson={lesson} />
  else page = <Home />

  return (
    <>
      <InkFilters />
      {p.settings.leaves && !inSession && <FallingLeaves />}
      {!inSession && <TopBar section={section} />}
      <main className={`relative mx-auto max-w-2xl px-4 ${inSession ? '' : 'pb-32 md:pb-16'}`}>{page}</main>
      {!inSession && <BottomNav section={section} />}
      <NoVoiceNotice />
    </>
  )
}

const isActive = (id: string, section?: string) =>
  id === 'lessons' ? ['lessons', 'lesson', 'practice'].includes(section ?? '') : (section ?? '') === id

const NAV = [
  { id: '', glyph: '道', label: 'Home', to: '#/' },
  { id: 'lessons', glyph: '学', label: 'Lessons', to: lessons.length > 1 ? '#/lessons' : href('lesson', lessons[0]?.id ?? '') },
  { id: 'review', glyph: '復', label: 'Review', to: '#/review' },
  { id: 'settings', glyph: '設', label: 'Settings', to: '#/settings' },
]

/** Shown when audio is requested but the device has no Japanese voice */
function NoVoiceNotice() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let t: number | undefined
    const on = () => {
      setShow(true)
      clearTimeout(t)
      t = window.setTimeout(() => setShow(false), 6000)
    }
    window.addEventListener(NO_VOICE_EVENT, on)
    return () => window.removeEventListener(NO_VOICE_EVENT, on)
  }, [])
  if (!show) return null
  return (
    <div className="fixed inset-x-0 top-[max(env(safe-area-inset-top),0.75rem)] z-50 flex animate-rise justify-center px-4">
      <a href="#/settings" onClick={() => setShow(false)} className="card max-w-md px-4 py-3 text-sm text-ink-2 shadow-2xl">
        <span className="font-semibold text-ink">No Japanese voice on this device.</span> Install one in your system settings. Tap for steps.
      </a>
    </div>
  )
}

function TopBar({ section }: { section?: string }) {
  const { p, setSettings, sync } = useProgress()
  const due = useDue()
  const modes = ['smart', 'all', 'none'] as const
  const fMode = p.settings.furigana
  const fLabel = { smart: 'Smart', all: 'On', none: 'Off' }[fMode]
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
        <a href="#/" className="flex items-center gap-2.5">
          <Seal size={34} />
          <span className="font-display text-[1.35rem] font-semibold tracking-wide">Kotodama</span>
        </a>
        <nav className="ml-4 hidden gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.id} href={n.to} className={`rounded-[3px] px-3 py-1 font-display text-lg ${isActive(n.id, section) ? 'text-crimson' : 'text-ink-2 hover:text-ink'}`}>
              {n.label}
              {n.id === 'review' && due > 0 && <span className="ml-1.5 text-sm text-crimson tabular-nums">{due}</span>}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSettings({ furigana: modes[(modes.indexOf(fMode) + 1) % 3] })}
            className="chip cursor-pointer gap-1.5 bg-card/70 py-1"
            title="Furigana: Smart hides readings for kanji within your WaniKani level"
          >
            <span className="font-jp text-[0.95rem] text-ink">ふ</span>
            {fLabel}
          </button>
          <span
            title={{ ok: 'Synced', syncing: 'Syncing…', offline: 'Offline: saved on this device', 'signed-out': 'Signed out: reload to sign in', local: 'Saved on this device only' }[sync]}
            className={`size-2 rounded-full ${sync === 'ok' ? 'bg-moss' : sync === 'syncing' ? 'animate-pulse bg-ochre' : 'bg-crimson/70'}`}
          />
        </div>
      </div>
    </header>
  )
}

function BottomNav({ section }: { section?: string }) {
  const due = useDue()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {NAV.map((n) => {
          const active = isActive(n.id, section)
          return (
            <a key={n.id} href={n.to} className={`relative flex flex-col items-center gap-0.5 pt-2 pb-2.5 ${active ? 'text-crimson' : 'text-ink-2'}`}>
              <span className="font-brush text-[1.45rem] leading-none">{n.glyph}</span>
              <span className="font-display text-[0.8rem] font-semibold tracking-wider">{n.label}</span>
              {n.id === 'review' && due > 0 && (
                <span className="absolute top-1 left-1/2 ml-3 min-w-5 rounded-full bg-crimson px-1.5 text-center font-serif text-[0.7rem] leading-5 text-[#f7f2e8] tabular-nums">
                  {due > 99 ? '99+' : due}
                </span>
              )}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
