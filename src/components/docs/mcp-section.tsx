'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { McpDescription } from '@/server/mcp-docs'
import { useTranslation } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { exampleFor, type JsonSchema, type OpenApiDoc } from './openapi'
import { Badge, CodeBlock, CodeTabs, CopyButton, InlineText } from './primitives'
import { SchemaView } from './schema-view'

type McpTool = McpDescription['tools'][number]

function clientConfigs(url: string, token: string) {
  const auth = `Bearer ${token}`
  const host = (() => {
    try {
      return new URL(url).hostname
    } catch {
      return ''
    }
  })()
  // mcp-remote refuses plain HTTP except for localhost unless told otherwise
  const allowHttp = url.startsWith('http://') && host !== 'localhost' && host !== '127.0.0.1'
  const json = (value: unknown) => JSON.stringify(value, null, 2)

  return [
    {
      id: 'cursor',
      label: 'Cursor',
      note: '.cursor/mcp.json · ~/.cursor/mcp.json',
      language: 'json' as const,
      code: json({ mcpServers: { planvas: { url, headers: { Authorization: auth } } } }),
    },
    {
      id: 'claude-code',
      label: 'Claude Code',
      language: 'shell' as const,
      code: `claude mcp add --transport http planvas ${url} \\\n  --header "Authorization: ${auth}"`,
    },
    {
      id: 'vscode',
      label: 'VS Code',
      note: '.vscode/mcp.json',
      language: 'json' as const,
      code: json({ servers: { planvas: { type: 'http', url, headers: { Authorization: auth } } } }),
    },
    {
      id: 'claude-desktop',
      label: 'Claude Desktop',
      note: 'claude_desktop_config.json · via mcp-remote',
      language: 'json' as const,
      code: json({
        mcpServers: {
          planvas: {
            command: 'npx',
            args: ['-y', 'mcp-remote', url, '--header', 'Authorization:${PLANVAS_AUTH}', ...(allowHttp ? ['--allow-http'] : [])],
            env: { PLANVAS_AUTH: auth },
          },
        },
      }),
    },
    {
      id: 'curl',
      label: 'cURL',
      note: 'JSON-RPC 2.0',
      language: 'shell' as const,
      code: [
        `curl -X POST ${url}`,
        `  -H "Authorization: ${auth}"`,
        `  -H "Content-Type: application/json"`,
        `  -H "Accept: application/json, text/event-stream"`,
        `  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
      ].join(' \\\n'),
    },
  ]
}

/** Example arguments: one way to pick slots (range over dates) and no "clear everything". */
function exampleArguments(tool: McpTool, doc: OpenApiDoc): Record<string, unknown> {
  const args = (exampleFor(tool.inputSchema as JsonSchema, doc) ?? {}) as Record<string, unknown>
  if ('from' in args && 'dates' in args) delete args.dates
  delete args.all
  return args
}

function ToolItem({ tool, doc }: { tool: McpTool; doc: OpenApiDoc }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const a = tool.annotations ?? {}

  useEffect(() => {
    const openIfTarget = () => {
      if (window.location.hash === `#tool-${tool.name}`) setOpen(true)
    }
    openIfTarget()
    window.addEventListener('hashchange', openIfTarget)
    return () => window.removeEventListener('hashchange', openIfTarget)
  }, [tool.name])
  const call = useMemo(
    () =>
      JSON.stringify(
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool.name, arguments: exampleArguments(tool, doc) } },
        null,
        2
      ),
    [tool, doc]
  )

  return (
    <div id={`tool-${tool.name}`} className="scroll-mt-20 rounded-md border border-paper-lines bg-surface">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-paper-warm/50 transition-colors rounded-md"
      >
        <code className="font-mono text-[13px] font-semibold text-ink">{tool.name}</code>
        <span className="hidden min-w-0 flex-1 truncate text-[13px] text-ink-light md:block">{tool.description}</span>
        <span className="ml-auto flex flex-shrink-0 items-center gap-1">
          {a.readOnlyHint ? (
            <Badge tone="green">{t('docs', 'readOnly')}</Badge>
          ) : a.destructiveHint ? (
            <Badge tone="red">{t('docs', 'destructive')}</Badge>
          ) : (
            <Badge tone="orange">{t('docs', 'writes')}</Badge>
          )}
          {a.idempotentHint && !a.readOnlyHint && <Badge>{t('docs', 'idempotent')}</Badge>}
        </span>
        <ChevronRight size={16} className={cn('flex-shrink-0 text-ink-faded transition-transform', open && 'rotate-90')} />
      </button>
      {open && (
        <div className="grid gap-6 border-t border-paper-lines px-4 py-4 xl:grid-cols-2">
          <div className="min-w-0 space-y-3">
            {tool.description && <InlineText text={tool.description} className="block text-sm text-ink-light leading-relaxed" />}
            <div>
              <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{t('docs', 'toolInput')}</h4>
              <SchemaView schema={tool.inputSchema as JsonSchema} doc={doc} emptyText={t('docs', 'toolNoInput')} />
            </div>
          </div>
          <div className="min-w-0">
            <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{t('docs', 'exampleCall')}</h4>
            <CodeBlock code={call} language="json" />
          </div>
        </div>
      )}
    </div>
  )
}

export function McpSetup({ mcp, mcpUrl, token }: { mcp: McpDescription; mcpUrl: string; token: string }) {
  const { t } = useTranslation()
  const [insertToken, setInsertToken] = useState(false)
  const tabs = useMemo(() => clientConfigs(mcpUrl, insertToken && token ? token : 'YOUR_TOKEN'), [mcpUrl, insertToken, token])

  const facts = [
    { label: t('docs', 'mcpUrl'), value: mcpUrl, copy: true },
    { label: t('docs', 'mcpTransport'), value: t('docs', 'mcpTransportValue') },
    { label: t('docs', 'mcpAuth'), value: 'Authorization: Bearer <token>' },
    { label: t('docs', 'mcpServer'), value: `${mcp.name} ${mcp.version} · ${mcp.tools.length} tools` },
  ]

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink-light leading-relaxed">{t('docs', 'mcpIntro')}</p>
      <dl className="grid gap-px overflow-hidden rounded-md border border-paper-lines bg-paper-lines sm:grid-cols-2">
        {facts.map(f => (
          <div key={f.label} className="bg-surface px-3 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{f.label}</dt>
            <dd className="mt-0.5 flex items-center gap-1 font-mono text-[13px] text-ink break-all">
              {f.value}
              {f.copy && <CopyButton text={f.value} />}
            </dd>
          </div>
        ))}
      </dl>

      <div>
        <label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={insertToken} onChange={e => setInsertToken(e.target.checked)} className="accent-[rgb(var(--ink-blue-rgb))]" />
          {t('docs', 'mcpInsertToken')}
        </label>
        <p className="mb-3 text-xs text-ink-faded">{t('docs', 'mcpTokenHint')}</p>
        <CodeTabs tabs={tabs} />
      </div>

      {mcp.instructions && (
        <div>
          <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{t('docs', 'mcpInstructions')}</h4>
          <CodeBlock code={mcp.instructions} language="text" wrap />
        </div>
      )}
    </div>
  )
}

export function McpTools({ tools, doc }: { tools: McpTool[]; doc: OpenApiDoc }) {
  return (
    <div className="space-y-2">
      {tools.map(tool => (
        <ToolItem key={tool.name} tool={tool} doc={doc} />
      ))}
    </div>
  )
}
