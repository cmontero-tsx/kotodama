import type { ReactNode } from 'react'
import { useStudyPlan } from '../lib/hooks'
import { READY } from '../lib/plan'
import { useProgress } from '../lib/progress'
import { pickVoice, speak, useJaVoices } from '../lib/speech'
import { knownKanji } from '../lib/wanikani'
import { BrushStroke } from './decor/Decor'
import { Ja } from './Ja'

export function SettingsPage() {
  const { p, setSettings, update, sync, email, syncNow } = useProgress()
  const s = p.settings
  const plan = useStudyPlan()
  const voices = useJaVoices()
  const current = pickVoice(s.voice)

  return (
    <div className="space-y-8 pt-6">
      <header>
        <h1 className="font-brush text-[2.5rem] leading-tight">設定</h1>
        <BrushStroke className="h-3 w-28" />
      </header>

      <Group title="Furigana">
        <Segmented
          value={s.furigana}
          onChange={(furigana) => setSettings({ furigana })}
          options={[
            ['smart', 'Smart'],
            ['all', 'Always'],
            ['none', 'Off'],
          ]}
        />
        <p className="text-sm text-mute">Smart hides readings for words whose kanji are all within your WaniKani level. Tap any word to reveal its reading.</p>
        <label className="block">
          <span className="flex justify-between font-display text-lg">
            WaniKani level <span className="tabular-nums">{s.wkLevel}</span>
          </span>
          <input type="range" min={0} max={60} value={s.wkLevel} onChange={(e) => setSettings({ wkLevel: +e.target.value })} className="w-full accent-[var(--crimson)]" />
          <span className="text-sm text-mute">≈ {knownKanji(s.wkLevel).size} kanji treated as known</span>
        </label>
        <div className="card px-4 py-3">
          <p className="text-xs text-mute">Preview</p>
          <Ja text="{昨日|きのう}は{熱|ねつ}があったので、{一日中|いちにちじゅう}{寝|ね}ていたんです。{今日|きょう}は{元気|げんき}です。" className="text-lg" />
        </div>
      </Group>

      <Group title="Voice">
        {voices.length ? (
          <>
            <select value={current?.name ?? ''} onChange={(e) => setSettings({ voice: e.target.value })} className="card w-full px-3 py-2.5 font-serif">
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
            <p className="text-sm text-mute">If a voice plays silence, pick another one and tap Test voice. Just installed a voice? Quit and reopen the browser so it shows up here.</p>
            <label className="block">
              <span className="flex justify-between font-display text-lg">
                Speed <span className="tabular-nums">{s.rate.toFixed(2)}×</span>
              </span>
              <input type="range" min={0.5} max={1.2} step={0.05} value={s.rate} onChange={(e) => setSettings({ rate: +e.target.value })} className="w-full accent-[var(--crimson)]" />
            </label>
            <button type="button" onClick={() => speak('明日は晴れるでしょう。気温は十五度ぐらいでしょう。', { rate: s.rate, voice: s.voice })} className="btn btn-ghost w-full">
              Test voice
            </button>
          </>
        ) : (
          <div className="space-y-2 text-ink-2">
            <p>No Japanese voice found on this device, so audio is silent and listening drills are hidden. Install one, then restart the browser:</p>
            <ul className="list-disc space-y-1 pl-5 text-[0.95rem]">
              <li><b>macOS:</b> System Settings › Accessibility › Spoken Content › System voice › Manage Voices… › Japanese › download Kyoko or Otoya</li>
              <li><b>iPhone:</b> Settings › Accessibility › Spoken Content › Voices › Japanese</li>
              <li><b>Android:</b> Settings › Google Text-to-speech › Install voice data › Japanese</li>
              <li><b>Windows:</b> Settings › Time &amp; language › Speech › Add voices › Japanese</li>
            </ul>
          </div>
        )}
      </Group>

      <Group title="Pace">
        <label className="block">
          <span className="flex justify-between font-display text-lg">
            New cards per day <span className="tabular-nums">{s.newPerDay}</span>
          </span>
          <input type="range" min={5} max={40} value={s.newPerDay} onChange={(e) => setSettings({ newPerDay: +e.target.value })} className="w-full accent-[var(--crimson)]" />
          <span className="text-sm text-mute">
            Shared by every practice mode. Reviews aren’t limited, and “Learn more now” lifts it for a session.
            {plan.ready.days > 0 && ` At this pace, Lesson ${plan.lesson.number} is about ${plan.ready.days} study ${plan.ready.days === 1 ? 'day' : 'days'} from ${READY.started * 100}% started.`} More new cards a day means more reviews a few days later.
          </span>
        </label>
        <label className="block">
          <span className="flex justify-between font-display text-lg">
            Questions per session <span className="tabular-nums">{s.sessionSize}</span>
          </span>
          <input type="range" min={5} max={30} value={s.sessionSize} onChange={(e) => setSettings({ sessionSize: +e.target.value })} className="w-full accent-[var(--crimson)]" />
          <span className="text-sm text-mute">Session length doesn’t change the daily limit.</span>
        </label>
      </Group>

      <Group title="Look & feel">
        <Segmented
          value={s.theme}
          onChange={(theme) => setSettings({ theme })}
          options={[
            ['auto', 'Auto'],
            ['light', 'Washi'],
            ['dark', 'Sumi'],
          ]}
        />
        <Toggle label="Falling leaves" checked={s.leaves} onChange={(leaves) => setSettings({ leaves })} />
      </Group>

      <Group title="Sync">
        <p className="text-ink-2">
          {sync === 'ok' && (
            <>
              Synced as <span className="font-semibold text-ink">{email}</span>.
            </>
          )}
          {sync === 'syncing' && 'Syncing…'}
          {sync === 'offline' && 'Offline. Progress is saved on this device and will sync when you reconnect.'}
          {sync === 'signed-out' && 'Your sign-in expired. Reload the page to sign in again.'}
          {sync === 'local' && 'Not syncing: progress is saved on this device only.'}
        </p>
        <button type="button" onClick={syncNow} className="btn btn-ghost w-full">
          Sync now
        </button>
      </Group>

      <Group title="Danger zone">
        <button
          type="button"
          onClick={() => {
            if (confirm('Erase all progress on every device? This cannot be undone.'))
              update((prev) => ({ ...prev, srs: {}, read: {}, resetAt: Date.now() }))
          }}
          className="btn btn-ghost w-full text-crimson"
        >
          Reset progress
        </button>
      </Group>
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="eyebrow">{title}</h2>
      {children}
    </section>
  )
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="card grid grid-flow-col p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`cursor-pointer rounded-[2px] py-2 font-display text-lg transition ${value === v ? 'bg-ink text-paper' : 'text-ink-2'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between font-display text-lg">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[var(--crimson)]" />
    </label>
  )
}
