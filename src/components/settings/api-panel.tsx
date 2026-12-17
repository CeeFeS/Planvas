'use client'

import { useEffect, useState } from 'react'
import { BookOpen, Check, Copy, KeyRound } from 'lucide-react'
import { useTranslation } from '@/lib/language-context'
import { getPocketBase } from '@/lib/pocketbase'

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-sm text-ink-light">{label}</span>
      <span className="flex min-w-0 items-center gap-1">
        <code className="truncate font-mono text-xs text-ink">{value}</code>
        <button
          type="button"
          className="btn-icon h-7 w-7 flex-shrink-0"
          onClick={() => {
            void navigator.clipboard?.writeText(value)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          aria-label={label}
        >
          {copied ? <Check size={14} className="text-chip-green-300" /> : <Copy size={14} />}
        </button>
      </span>
    </div>
  )
}

export function ApiPanel() {
  const { t } = useTranslation()
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => setOrigin(window.location.origin), [])

  const copyToken = () => {
    void navigator.clipboard?.writeText(getPocketBase().authStore.token)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-hand text-xl text-ink mb-2">{t('settings', 'api')}</h3>
        <p className="text-sm text-ink-light">{t('settings', 'apiDesc')}</p>
      </div>

      <div className="divide-y divide-paper-lines rounded-lg border border-paper-lines px-4">
        <CopyRow label="REST API" value={`${origin}/api/v1`} />
        <CopyRow label="MCP" value={`${origin}/mcp`} />
      </div>

      <div className="flex flex-wrap gap-2">
        <a href="/docs" target="_blank" rel="noopener" className="btn-notebook btn-notebook-primary text-sm">
          <BookOpen size={16} />
          {t('settings', 'openDocs')}
        </a>
        <button type="button" onClick={copyToken} className="btn-notebook text-sm">
          {copied ? <Check size={16} className="text-chip-green-300" /> : <KeyRound size={16} />}
          {t('settings', 'copyToken')}
        </button>
      </div>

      <div className="pt-4 border-t border-paper-lines">
        <p className="text-xs text-ink-faded">{t('settings', 'apiTokenHint')}</p>
      </div>
    </div>
  )
}
