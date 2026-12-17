'use client'

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from '@/lib/language-context'
import { getPocketBase } from '@/lib/pocketbase'
import { cn } from '@/lib/utils'
import type { HttpMethod } from './openapi'

export function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text)
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }
  return [copied, copy]
}

export function CopyButton({ text, className, label }: { text: string; className?: string; label?: string }) {
  const { t } = useTranslation()
  const [copied, copy] = useCopy()
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={cn(
        'inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs text-ink-light hover:text-ink hover:bg-paper-warm transition-colors',
        className
      )}
      aria-label={label ?? t('docs', 'copy')}
      title={label ?? t('docs', 'copy')}
    >
      {copied ? <Check size={13} className="text-chip-green-300" /> : <Copy size={13} />}
      {label && <span>{copied ? t('docs', 'copied') : label}</span>}
    </button>
  )
}

const JSON_TOKEN = /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g

function highlightJson(code: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of code.matchAll(JSON_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(code.slice(last, index))
    const token = match[0]
    let className = 'text-[#A63603] dark:text-[#FDAE6B]'
    if (token.startsWith('"')) {
      className = match[2] ? 'text-ink-blue' : 'text-chip-green-400 dark:text-chip-green-100'
    } else if (/^(true|false|null)$/.test(token)) {
      className = 'text-[#54278F] dark:text-[#BCBDDC]'
    }
    nodes.push(
      <span key={index} className={className}>
        {token}
      </span>
    )
    last = index + token.length
  }
  if (last < code.length) nodes.push(code.slice(last))
  return nodes
}

export function CodeBlock({
  code,
  language,
  className,
  maxHeight = 'max-h-96',
  wrap = false,
}: {
  code: string
  language?: 'json' | 'shell' | 'text'
  className?: string
  maxHeight?: string
  /** Wrap long lines (prose) instead of scrolling sideways (code) */
  wrap?: boolean
}) {
  return (
    <div className={cn('group relative rounded-md border border-paper-lines bg-paper-warm/60', className)}>
      <CopyButton text={code} className="absolute right-1.5 top-1.5 bg-surface/80 opacity-70 group-hover:opacity-100" />
      <pre
        className={cn(
          'overflow-auto p-3 pr-10 font-mono text-[12px] leading-relaxed text-ink',
          wrap && 'whitespace-pre-wrap break-words',
          maxHeight
        )}
      >
        <code>{language === 'json' ? highlightJson(code) : code}</code>
      </pre>
    </div>
  )
}

export interface CodeTab {
  id: string
  label: string
  code: string
  language?: 'json' | 'shell' | 'text'
  note?: ReactNode
}

export function CodeTabs({ tabs, className }: { tabs: CodeTab[]; className?: string }) {
  const [active, setActive] = useState(tabs[0]?.id)
  const current = tabs.find(tab => tab.id === active) ?? tabs[0]
  if (!current) return null
  return (
    <div className={className}>
      <div className="flex flex-wrap gap-1 mb-1.5" role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === current.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              'rounded px-2 py-1 text-xs font-medium transition-colors',
              tab.id === current.id ? 'bg-ink-blue/10 text-ink-blue' : 'text-ink-light hover:text-ink hover:bg-paper-warm'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current.note && <p className="mb-1.5 text-xs text-ink-faded">{current.note}</p>}
      <CodeBlock code={current.code} language={current.language} />
    </div>
  )
}

const METHOD_STYLES: Record<HttpMethod, string> = {
  get: 'bg-chip-green-400/10 text-chip-green-400 dark:text-chip-green-200',
  post: 'bg-chip-blue-400/10 text-chip-blue-400 dark:text-chip-blue-100',
  put: 'bg-chip-orange-400/10 text-chip-orange-400 dark:text-chip-orange-100',
  patch: 'bg-chip-purple-400/10 text-chip-purple-400 dark:text-chip-purple-100',
  delete: 'bg-ink-red/10 text-ink-red',
}

export function MethodBadge({ method, className }: { method: HttpMethod; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-[3.75rem] flex-shrink-0 justify-center rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase',
        METHOD_STYLES[method],
        className
      )}
    >
      {method}
    </span>
  )
}

/** Path with `{param}` segments emphasized. */
export function PathLabel({ path }: { path: string }) {
  return (
    <span className="font-mono text-[13px] text-ink break-all">
      {path.split(/(\{\w+\})/).map((part, i) =>
        part.startsWith('{') ? (
          <span key={i} className="text-ink-blue">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </span>
  )
}

/** Renders the `code` and **bold** spans used in API descriptions. */
export function InlineText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/)
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={i} className="rounded border border-paper-lines bg-paper-warm px-1 py-px font-mono text-[0.85em]">
              {part.slice(1, -1)}
            </code>
          )
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          )
        }
        return <Fragment key={i}>{part}</Fragment>
      })}
    </span>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'blue' | 'green' | 'red' | 'orange' }) {
  const tones = {
    neutral: 'border-paper-lines text-ink-light',
    blue: 'border-ink-blue/30 text-ink-blue',
    green: 'border-chip-green-300/40 text-chip-green-400 dark:text-chip-green-200',
    red: 'border-ink-red/30 text-ink-red',
    orange: 'border-chip-orange-300/40 text-chip-orange-400 dark:text-chip-orange-100',
  }
  return (
    <span className={cn('inline-flex items-center rounded border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide', tones[tone])}>
      {children}
    </span>
  )
}

/** Session token of the signed-in browser user (works as API bearer token). */
export function useSessionToken(): string {
  const [token, setToken] = useState('')
  useEffect(() => {
    const pb = getPocketBase()
    setToken(pb.authStore.token)
    return pb.authStore.onChange(next => setToken(next))
  }, [])
  return token
}
