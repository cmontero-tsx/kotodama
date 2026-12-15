/// <reference types="@cloudflare/workers-types" />
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { merge, normalize } from '../shared/progress'

interface Env {
  DB: D1Database
  /** e.g. "myteam.cloudflareaccess.com" */
  ACCESS_TEAM_DOMAIN: string
  /** Application Audience (AUD) tag of the Access app */
  ACCESS_AUD: string
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

let jwks: { team: string; set: ReturnType<typeof createRemoteJWKSet> } | undefined

/** Returns the signed-in email from a verified Cloudflare Access JWT, or null. */
async function userEmail(req: Request, env: Env): Promise<string | null> {
  // `vite dev` only: no Access in front of localhost. Statically false in the production build.
  if (import.meta.env.DEV) return 'dev@localhost'

  const token = req.headers.get('cf-access-jwt-assertion')
  const team = env.ACCESS_TEAM_DOMAIN?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  if (!token || !team || !env.ACCESS_AUD) return null
  if (jwks?.team !== team) jwks = { team, set: createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`)) }
  try {
    const { payload } = await jwtVerify(token, jwks.set, { issuer: `https://${team}`, audience: env.ACCESS_AUD })
    return typeof payload.email === 'string' ? payload.email.toLowerCase() : null
  } catch {
    return null
  }
}

let schemaReady: Promise<unknown> | undefined
const ensureSchema = (db: D1Database) =>
  (schemaReady ??= db
    .prepare('CREATE TABLE IF NOT EXISTS progress (email TEXT PRIMARY KEY, doc TEXT NOT NULL, updated_at INTEGER NOT NULL)')
    .run()
    .catch((e) => {
      schemaReady = undefined
      throw e
    }))

// Static files are served by Workers Assets; this only runs for /api/* (see wrangler.jsonc).
export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url)
    if (pathname !== '/api/sync') return json({ error: 'Not found' }, 404)
    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

    const email = await userEmail(req, env)
    if (!email) return json({ error: 'Unauthorized' }, 401)

    const body = await req.text()
    if (body.length > 1_000_000) return json({ error: 'Too large' }, 413)
    let incoming
    try {
      incoming = normalize(JSON.parse(body))
    } catch {
      return json({ error: 'Bad JSON' }, 400)
    }

    // Merge the device's copy into the stored one and return the union, so every sync is two-way.
    await ensureSchema(env.DB)
    const row = await env.DB.prepare('SELECT doc FROM progress WHERE email = ?').bind(email).first<{ doc: string }>()
    const merged = merge(normalize(row ? JSON.parse(row.doc) : null), incoming)
    await env.DB.prepare(
      'INSERT INTO progress (email, doc, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(email) DO UPDATE SET doc = ?2, updated_at = ?3',
    )
      .bind(email, JSON.stringify(merged), Date.now())
      .run()
    return json({ email, progress: merged })
  },
} satisfies ExportedHandler<Env>
