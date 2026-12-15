import { useEffect, useState } from 'react'

// Browser text-to-speech (ja-JP) using the device's own voices: iOS/macOS (Kyoko, O-ren, Otoya),
// Android (Google), Windows/Edge (Nanami). Some desktop Linux browsers have none.

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
/** Natural-sounding voices that work through the Web Speech API, best first */
const PREFERRED = ['Kyoko', 'O-ren', 'Otoya', 'Nanami', 'Google', 'Haruka', 'Ayumi', 'Ichiro', 'Hattori']

const jaVoices = () => (synth?.getVoices() ?? []).filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ja'))

export function useJaVoices() {
  const [voices, setVoices] = useState(jaVoices)
  useEffect(() => {
    if (!synth) return
    const on = () => setVoices(jaVoices())
    synth.addEventListener('voiceschanged', on)
    on()
    return () => synth.removeEventListener('voiceschanged', on)
  }, [])
  return voices
}

export const ttsSupported = () => !!synth && jaVoices().length > 0

/** macOS "super-compact" voices are placeholders that can play silence; enhanced/premium sound best */
const quality = (v: SpeechSynthesisVoice) =>
  /super-compact/i.test(v.voiceURI) ? 0 : /enhanced|premium|natural|neural/i.test(`${v.name} ${v.voiceURI}`) ? 2 : 1

export function pickVoice(name: string) {
  const vs = jaVoices().sort((a, b) => quality(b) - quality(a))
  const local = vs.filter((v) => v.localService)
  const byName = (list: SpeechSynthesisVoice[]) => PREFERRED.map((p) => list.find((v) => v.name.includes(p))).find(Boolean)
  return vs.find((v) => v.name === name) ?? byName(local) ?? byName(vs) ?? local[0] ?? vs[0]
}

export const NO_VOICE_EVENT = 'kotodama:no-voice'

let current: SpeechSynthesisUtterance | undefined // keep a reference so the engine can't drop it mid-sentence
let timer: number | undefined

export function speak(text: string, opts: { rate?: number; voice?: string } = {}) {
  if (!synth) return
  const voice = pickVoice(opts.voice ?? '')
  // Voices are loaded but none is Japanese: an English voice would just play silence, so say why instead.
  if (!voice && synth.getVoices().length > 0) {
    window.dispatchEvent(new Event(NO_VOICE_EVENT))
    return
  }
  const say = (withVoice: boolean) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = voice?.lang ?? 'ja-JP'
    u.rate = opts.rate ?? 0.9
    if (withVoice && voice) u.voice = voice
    // If the chosen voice can't be used, retry once with the system's default voice for the language.
    u.onerror = (e) => {
      if (withVoice && e.error !== 'interrupted' && e.error !== 'canceled') say(false)
    }
    current = u
    synth.speak(u)
  }
  clearTimeout(timer)
  if (synth.speaking || synth.pending) {
    synth.cancel()
    // Firefox drops an utterance queued in the same tick as cancel(), so give it a moment.
    timer = window.setTimeout(() => say(true), 120)
  } else say(true)
}

/** For debugging in the console: which utterance is playing */
export const currentUtterance = () => current
