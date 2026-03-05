import { useMemo, useState } from 'react'

type ApiResp = { code: string; shortUrl: string }
type ApiErr =
  | { error?: string }
  | { message?: string }
  | { errors?: Array<{ defaultMessage?: string; message?: string }> }

type HistoryItem = {
  id: string
  originalUrl: string
  shortUrl: string
  createdAt: number
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function cn(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(' ')
}

function normalizeUrl(input: string) {
  const raw = input.trim()
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    throw new Error('Inserisca un URL valido, es: https://example.com')
  }
  const p = u.protocol.toLowerCase()
  if (p !== 'http:' && p !== 'https:') throw new Error('Sono accettati solo URL http/https')
  if (!u.hostname) throw new Error('Host mancante nell’URL')
  return u.toString()
}

async function readErrorMessage(r: Response) {
  // prova JSON, altrimenti testo, altrimenti statusText
  const ct = r.headers.get('content-type') || ''
  if (ct.includes('application/json')) {
    const data = (await r.json().catch(() => null)) as (ApiErr & Record<string, any>) | null
    if (!data) return r.statusText || 'Errore'
    // nostro handler: { error: "..." }
    if (typeof (data as any).error === 'string') return (data as any).error
    // spring default: { message: "..."} oppure validation errors
    if (typeof (data as any).message === 'string') return (data as any).message
    if (Array.isArray((data as any).errors) && (data as any).errors.length) {
      const m = (data as any).errors[0]?.defaultMessage || (data as any).errors[0]?.message
      if (m) return m
    }
    if (typeof (data as any).error === 'string') return (data as any).error
    return r.statusText || 'Errore'
  }
  const t = await r.text().catch(() => '')
  return t || r.statusText || 'Errore'
}

export default function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [result, setResult] = useState<ApiResp | null>(null)

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem('history')
      return raw ? (JSON.parse(raw) as HistoryItem[]) : []
    } catch {
      return []
    }
  })

  const canSubmit = useMemo(() => url.trim().length > 0 && !loading, [url, loading])

  function persist(next: HistoryItem[]) {
    setHistory(next)
    try {
      localStorage.setItem('history', JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  async function onShorten() {
    setErr(null)
    setResult(null)

    let normalized = ''
    try {
      normalized = normalizeUrl(url)
    } catch (e: any) {
      setErr(e?.message ?? 'URL non valido')
      return
    }

    setLoading(true)
    try {
      const r = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      })

      if (!r.ok) {
        setErr(await readErrorMessage(r))
        return
      }

      const data = (await r.json()) as ApiResp
      setResult(data)

      const item: HistoryItem = {
        id: uid(),
        originalUrl: normalized,
        shortUrl: data.shortUrl,
        createdAt: Date.now(),
      }
      persist([item, ...history].slice(0, 10))
    } catch {
      setErr('Errore di rete. Backend avviato su http://localhost:8080 ?')
    } finally {
      setLoading(false)
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // niente drama
    }
  }

  function clearHistory() {
    persist([])
  }

  return (
    <div className="min-h-screen bg-[#05070f] text-white">
      {/* background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-fuchsia-500/30 via-cyan-400/25 to-indigo-500/30 blur-3xl" />
        <div className="absolute -bottom-40 right-[-80px] h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-emerald-400/20 via-sky-400/20 to-violet-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.10),transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-10">
        {/* header */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.55)]" />
              Java Spring Boot + React
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              URL Shortener
              <span className="bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
                {' '}
                for grown-ups
              </span>
            </h1>
            {/* <p className="mt-3 max-w-2xl text-sm text-white/70 sm:text-base">
              Interfaccia moderna, UX pulita, e un redirect 302 che non fa domande indiscrete.
            </p> */}
          </div>

        </header>

        {/* main grid */}
        <main className="mt-10 grid gap-6 lg:grid-cols-5">
          {/* create card */}
          <section className="lg:col-span-3">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Crea un link corto</h2>
                  <p className="mt-1 text-sm text-white/65">
                    Inserisci un URL (http/https). Il backend restituisce <span className="font-mono">code</span> e <span className="font-mono">shortUrl</span>.
                  </p>
                </div>
                <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 sm:block">
                  localhost → proxy Vite → :8080
                </div>
              </div>

              <div className="mt-5">
                <label className="text-xs font-medium text-white/70">URL originale</label>

                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35">
                      ⟲
                    </span>
                    <input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && canSubmit && onShorten()}
                      placeholder="https://example.com/very/long/link"
                      className="w-full rounded-2xl border border-white/10 bg-black/30 px-10 py-3 text-sm text-white placeholder:text-white/35 outline-none ring-0 transition focus:border-white/20 focus:bg-black/35 focus:shadow-[0_0_0_6px_rgba(59,130,246,0.15)]"
                    />
                  </div>

                  <button
                    onClick={onShorten}
                    disabled={!canSubmit}
                    className={cn(
                      'group relative overflow-hidden rounded-2xl px-5 py-3 text-sm font-semibold',
                      'bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-indigo-400 text-black',
                      'shadow-[0_12px_35px_rgba(99,102,241,0.25)] transition',
                      'hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40'
                    )}
                  >
                    <span className="relative z-10">
                      {loading ? 'Creazione…' : 'Shorten'}
                    </span>
                    <span className="absolute inset-0 -translate-x-full bg-white/35 blur-xl transition duration-700 group-hover:translate-x-full" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-white/45">
                  <span>Tip: incolli, premi Enter, copia.</span>
                  <button
                    type="button"
                    onClick={() => setUrl('https://example.com')}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 transition hover:bg-white/10"
                  >
                    Usa esempio
                  </button>
                </div>

                {err && (
                  <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    <div className="font-semibold">Errore</div>
                    <div className="mt-1 text-red-200/90">{err}</div>
                  </div>
                )}

                {result && (
                  <div className="mt-4 rounded-3xl border border-white/10 bg-black/25 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="text-xs text-white/45">Short URL</div>
                        <a
                          href={result.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 block truncate text-base font-semibold text-white underline decoration-white/20 underline-offset-4 hover:decoration-white/40"
                          title={result.shortUrl}
                        >
                          {result.shortUrl}
                        </a>
                        <div className="mt-1 text-xs text-white/50">
                          Code: <span className="rounded-lg bg-white/5 px-2 py-0.5 font-mono">{result.code}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => copy(result.shortUrl)}
                          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
                        >
                          Copy
                        </button>
                        <a
                          href={result.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:opacity-90"
                        >
                          Open
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </section>

          {/* history */}
          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Cronologia</h3>
                <button
                  onClick={clearHistory}
                  disabled={history.length === 0}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70 transition hover:bg-white/10 disabled:opacity-40"
                >
                  Clear
                </button>
              </div>

              {history.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-black/20 p-4 text-sm text-white/60">
                  Nessun link ancora.
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {history.map((h) => (
                    <li key={h.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs text-white/45">
                            {new Date(h.createdAt).toLocaleString()}
                          </div>
                          <a
                            href={h.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 block truncate text-sm font-semibold underline decoration-white/20 underline-offset-4 hover:decoration-white/40"
                            title={h.shortUrl}
                          >
                            {h.shortUrl}
                          </a>
                          <div className="mt-1 truncate text-xs text-white/55" title={h.originalUrl}>
                            {h.originalUrl}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => copy(h.shortUrl)}
                            className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/75 transition hover:bg-white/10"
                          >
                            Copy
                          </button>
                          <a
                            href={h.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl bg-white px-2 py-1 text-center text-xs font-semibold text-black transition hover:opacity-90"
                          >
                            Open
                          </a>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}