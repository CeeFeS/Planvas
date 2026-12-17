'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronRight, Lock, Loader2, Play, AlertTriangle } from 'lucide-react'
import { useTranslation } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import {
  curlSnippet,
  exampleFor,
  isPublic,
  jsSnippet,
  placeholderFor,
  pythonSnippet,
  typeLabel,
  type OpenApiDoc,
  type OperationEntry,
} from './openapi'
import { Badge, CodeBlock, CodeTabs, InlineText, MethodBadge, PathLabel } from './primitives'
import { SchemaView } from './schema-view'

const inputClass =
  'w-full rounded border border-paper-lines bg-surface px-2 py-1 font-mono text-xs text-ink outline-none focus:border-ink-blue'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{children}</h4>
}

interface TryResult {
  status?: number
  ms?: number
  body: string
  json: boolean
  error?: boolean
}

function TryIt({
  entry,
  doc,
  token,
  bodyExample,
}: {
  entry: OperationEntry
  doc: OpenApiDoc
  token: string
  bodyExample: unknown
}) {
  const { t } = useTranslation()
  const { method, path, op } = entry
  const pathParams = op.parameters.filter(p => p.in === 'path')
  const queryParams = op.parameters.filter(p => p.in === 'query')
  const [params, setParams] = useState<Record<string, string>>({})
  const [query, setQuery] = useState<Record<string, string>>({})
  const [body, setBody] = useState(bodyExample === undefined ? '' : JSON.stringify(bodyExample, null, 2))
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<TryResult | null>(null)
  const [missing, setMissing] = useState<string[]>([])

  const send = async () => {
    const empty = pathParams.filter(p => !params[p.name]?.trim()).map(p => p.name)
    setMissing(empty)
    if (empty.length) return
    if (method === 'delete' && !window.confirm(t('docs', 'confirmDelete'))) return

    let payload: string | undefined
    if (op.requestBody && body.trim()) {
      try {
        payload = JSON.stringify(JSON.parse(body))
      } catch (error) {
        setResult({ body: `Invalid JSON: ${(error as Error).message}`, json: false, error: true })
        return
      }
    }

    const url =
      '/api/v1' +
      path.replace(/\{(\w+)\}/g, (_, name: string) => encodeURIComponent(params[name].trim())) +
      (() => {
        const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v.trim() !== ''))
        return qs.toString() ? `?${qs}` : ''
      })()

    setBusy(true)
    const started = performance.now()
    try {
      const res = await fetch(url, {
        method: method.toUpperCase(),
        headers: {
          ...(!isPublic(op) && token ? { Authorization: `Bearer ${token}` } : {}),
          ...(payload ? { 'Content-Type': 'application/json' } : {}),
        },
        body: payload,
      })
      const text = await res.text()
      let pretty = text
      let json = false
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2)
        json = true
      } catch {
        /* CSV or empty body */
      }
      setResult({ status: res.status, ms: Math.round(performance.now() - started), body: pretty, json })
    } catch (error) {
      setResult({ body: `${t('docs', 'requestFailed')}: ${(error as Error).message}`, json: false, error: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 rounded-md border border-ink-blue/25 bg-ink-blue/[0.03] p-3">
      <p className="flex items-center gap-1.5 text-xs text-ink-light">
        <AlertTriangle size={13} className="text-chip-orange-300" />
        {t('docs', 'tryItWarning')}
      </p>
      {[...pathParams, ...queryParams].length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {[...pathParams, ...queryParams].map(p => {
            const isPath = p.in === 'path'
            const value = (isPath ? params : query)[p.name] ?? ''
            return (
              <label key={`${p.in}-${p.name}`} className="block">
                <span className="mb-0.5 flex items-center gap-1 font-mono text-[11px] text-ink-light">
                  {p.name}
                  {isPath && <span className="text-ink-red">*</span>}
                </span>
                <input
                  value={value}
                  onChange={e => (isPath ? setParams : setQuery)(prev => ({ ...prev, [p.name]: e.target.value }))}
                  placeholder={isPath ? placeholderFor(path, p.name) : String(exampleFor(p.schema, doc) ?? '')}
                  className={cn(inputClass, missing.includes(p.name) && 'border-ink-red')}
                  spellCheck={false}
                />
              </label>
            )
          })}
        </div>
      )}
      {op.requestBody && (
        <label className="block">
          <span className="mb-0.5 block font-mono text-[11px] text-ink-light">body (JSON)</span>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={Math.min(12, Math.max(3, body.split('\n').length))}
            className={cn(inputClass, 'resize-y leading-relaxed')}
            spellCheck={false}
          />
        </label>
      )}
      <button type="button" onClick={send} disabled={busy} className="btn-notebook btn-notebook-primary text-xs">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
        {busy ? t('docs', 'sending') : t('docs', 'send')}
      </button>
      {result && (
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs">
            <span className="font-semibold text-ink-light">{t('docs', 'response')}</span>
            {result.status !== undefined && (
              <Badge tone={result.status < 300 ? 'green' : result.status < 500 ? 'orange' : 'red'}>{result.status}</Badge>
            )}
            {result.ms !== undefined && <span className="font-mono text-ink-faded">{result.ms} ms</span>}
          </div>
          <CodeBlock code={result.body || '(empty)'} language={result.json ? 'json' : 'text'} wrap={!result.json} />
        </div>
      )}
    </div>
  )
}

export function EndpointItem({
  entry,
  doc,
  origin,
  token,
}: {
  entry: OperationEntry
  doc: OpenApiDoc
  origin: string
  token: string
}) {
  const { t } = useTranslation()
  const { method, path, op } = entry
  const [open, setOpen] = useState(false)
  const [showTry, setShowTry] = useState(false)
  const [activeStatus, setActiveStatus] = useState(() => Object.keys(op.responses)[0])

  useEffect(() => {
    const openIfTarget = () => {
      if (window.location.hash === `#op-${op.operationId}`) setOpen(true)
    }
    openIfTarget()
    window.addEventListener('hashchange', openIfTarget)
    return () => window.removeEventListener('hashchange', openIfTarget)
  }, [op.operationId])

  const media = op.requestBody?.content['application/json']
  const bodyExample = media ? media.example ?? exampleFor(media.schema, doc) : undefined
  const successCode = Object.keys(op.responses).find(code => code.startsWith('2')) ?? '200'
  const success = op.responses[successCode]
  const isCsv = !!success?.content?.['text/csv']
  const auth = !isPublic(op)

  const snippets = useMemo(() => {
    const url = `${origin}/api/v1${path.replace(/\{(\w+)\}/g, (_, name: string) => placeholderFor(path, name))}`
    const request = { method, url, body: bodyExample, auth, text: isCsv }
    return [
      { id: 'curl', label: 'cURL', code: curlSnippet(request), language: 'shell' as const },
      { id: 'js', label: 'JavaScript', code: jsSnippet(request), language: 'text' as const },
      { id: 'python', label: 'Python', code: pythonSnippet(request), language: 'text' as const },
    ]
  }, [origin, path, method, bodyExample, auth, isCsv])

  const exampleResponse = useMemo(() => {
    const schema = success?.content?.['application/json']?.schema
    return schema ? JSON.stringify(exampleFor(schema, doc), null, 2) : null
  }, [success, doc])

  const activeResponse = op.responses[activeStatus]

  return (
    <div id={`op-${op.operationId}`} className="scroll-mt-20 rounded-md border border-paper-lines bg-surface">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper-warm/50 transition-colors rounded-md"
      >
        <MethodBadge method={method} />
        <PathLabel path={path} />
        <span className="ml-auto hidden truncate pl-3 text-[13px] text-ink-light sm:block">{op.summary}</span>
        {auth ? (
          <Lock size={12} className="flex-shrink-0 text-ink-faded" aria-label="Bearer token" />
        ) : (
          <Badge>{t('docs', 'noAuth')}</Badge>
        )}
        <ChevronRight size={16} className={cn('flex-shrink-0 text-ink-faded transition-transform', open && 'rotate-90')} />
      </button>

      {open && (
        <div className="grid gap-6 border-t border-paper-lines px-4 py-4 xl:grid-cols-2">
          <div className="min-w-0 space-y-5">
            <div>
              <h3 className="font-hand text-lg text-ink">{op.summary}</h3>
              {op.description && <InlineText text={op.description} className="mt-1 block text-sm text-ink-light leading-relaxed" />}
            </div>

            {op.parameters.length > 0 && (
              <div>
                <SectionTitle>{t('docs', 'parameters')}</SectionTitle>
                <ul className="divide-y divide-paper-lines/70">
                  {op.parameters.map(p => (
                    <li key={`${p.in}-${p.name}`} className="flex flex-wrap items-baseline gap-x-2 py-2">
                      <code className="font-mono text-[13px] font-semibold text-ink">{p.name}</code>
                      <span className="font-mono text-xs text-ink-light">{typeLabel(p.schema, doc)}</span>
                      <Badge>{p.in}</Badge>
                      {p.required && <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-red">{t('docs', 'required')}</span>}
                      {(p.description ?? p.schema.description) && (
                        <InlineText text={p.description ?? p.schema.description ?? ''} className="basis-full text-[13px] text-ink-light" />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {media && (
              <div>
                <SectionTitle>{t('docs', 'requestBody')} · application/json</SectionTitle>
                <SchemaView schema={media.schema} doc={doc} />
              </div>
            )}

            <div>
              <SectionTitle>{t('docs', 'responses')}</SectionTitle>
              <div className="mb-2 flex flex-wrap gap-1">
                {Object.keys(op.responses).map(code => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setActiveStatus(code)}
                    className={cn(
                      'rounded border px-2 py-0.5 font-mono text-xs transition-colors',
                      code === activeStatus ? 'border-ink-blue bg-ink-blue/10 text-ink-blue' : 'border-paper-lines text-ink-light hover:text-ink'
                    )}
                  >
                    {code}
                  </button>
                ))}
              </div>
              {activeResponse && (
                <>
                  <p className="mb-1 text-[13px] text-ink-light">{activeResponse.description}</p>
                  {activeResponse.content?.['application/json'] && (
                    <SchemaView schema={activeResponse.content['application/json'].schema} doc={doc} />
                  )}
                  {activeResponse.content?.['text/csv'] && <p className="font-mono text-xs text-ink-light">text/csv</p>}
                </>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            <CodeTabs tabs={snippets} />
            {exampleResponse && (
              <div>
                <SectionTitle>
                  {t('docs', 'exampleResponse')} · {successCode}
                </SectionTitle>
                <CodeBlock code={exampleResponse} language="json" maxHeight="max-h-72" />
              </div>
            )}
            <div>
              <button
                type="button"
                onClick={() => setShowTry(!showTry)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-blue hover:underline"
              >
                <Play size={14} />
                {t('docs', 'tryIt')}
              </button>
              {showTry && (
                <div className="mt-2">
                  <TryIt entry={entry} doc={doc} token={token} bodyExample={bodyExample} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
