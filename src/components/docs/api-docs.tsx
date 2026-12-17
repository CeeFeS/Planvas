'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Download, Eye, EyeOff, Search } from 'lucide-react'
import type { McpDescription } from '@/server/mcp-docs'
import { useAuth } from '@/lib/auth-context'
import { useTranslation } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { Header } from '@/components/layout/header'
import { LoginScreen } from '@/components/auth/login-screen'
import { EndpointItem } from './endpoint-item'
import { McpSetup, McpTools } from './mcp-section'
import { operationsByTag, type OpenApiDoc } from './openapi'
import { CodeBlock, CopyButton, useCopy, useSessionToken } from './primitives'

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function Section({ id, title, children, className }: { id: string; title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-docs-section className={cn('scroll-mt-20', className)}>
      {title && <h2 className="mb-3 font-hand text-2xl text-ink">{title}</h2>}
      {children}
    </section>
  )
}

function Fact({ label, value, copy }: { label: string; value: string; copy?: boolean }) {
  return (
    <div className="bg-surface px-3 py-2">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{label}</dt>
      <dd className="mt-0.5 flex items-center gap-1 font-mono text-[13px] text-ink break-all">
        {value}
        {copy && <CopyButton text={value} />}
      </dd>
    </div>
  )
}

function SessionToken({ token }: { token: string }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const [copied, copy] = useCopy()
  if (!token) return null
  const masked = `${token.slice(0, 12)}${'•'.repeat(24)}`
  return (
    <div className="rounded-md border border-paper-lines bg-surface p-3">
      <p className="text-sm font-medium text-ink">{t('docs', 'sessionToken')}</p>
      <p className="mb-2 text-xs text-ink-faded">{t('docs', 'sessionTokenDesc')}</p>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded border border-paper-lines bg-paper-warm/60 px-2 py-1.5 font-mono text-xs text-ink">
          export PLANVAS_TOKEN=&quot;{visible ? token : masked}&quot;
        </code>
        <button type="button" onClick={() => setVisible(!visible)} className="btn-icon" title={visible ? t('docs', 'hide') : t('docs', 'show')}>
          {visible ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <button type="button" onClick={() => copy(`export PLANVAS_TOKEN="${token}"`)} className="btn-notebook text-xs">
          {copied ? t('docs', 'copied') : t('docs', 'copy')}
        </button>
      </div>
    </div>
  )
}

function NavLink({ href, active, children, count }: { href: string; active: boolean; children: ReactNode; count?: number }) {
  return (
    <a
      href={href}
      className={cn(
        'flex items-center justify-between rounded px-2 py-1 text-[13px] transition-colors',
        active ? 'bg-ink-blue/10 font-medium text-ink-blue' : 'text-ink-light hover:bg-paper-warm hover:text-ink'
      )}
    >
      <span className="truncate">{children}</span>
      {count !== undefined && <span className="ml-2 font-mono text-[11px] text-ink-faded">{count}</span>}
    </a>
  )
}

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation()
  return (
    <label className="relative block">
      <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faded" />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={t('docs', 'search')}
        className="w-full rounded-md border border-paper-lines bg-surface py-1.5 pl-8 pr-2 text-[13px] text-ink outline-none focus:border-ink-blue"
      />
    </label>
  )
}

function DocsContent({ spec, mcp }: { spec: OpenApiDoc; mcp: McpDescription }) {
  const { t } = useTranslation()
  const token = useSessionToken()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('overview')
  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const apiUrl = `${origin}/api/v1`
  const mcpUrl = `${origin}/mcp`

  const needle = query.trim().toLowerCase()
  const groups = useMemo(() => {
    return operationsByTag(spec)
      .map(group => ({
        ...group,
        ops: needle
          ? group.ops.filter(({ method, path, op }) =>
              `${method} ${path} ${op.summary} ${op.description ?? ''} ${group.tag}`.toLowerCase().includes(needle)
            )
          : group.ops,
      }))
      .filter(group => group.ops.length > 0)
  }, [spec, needle])
  const tools = useMemo(
    () => (needle ? mcp.tools.filter(tool => `${tool.name} ${tool.description ?? ''}`.toLowerCase().includes(needle)) : mcp.tools),
    [mcp.tools, needle]
  )

  // Highlight the section that is currently at the top of the viewport
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-docs-section]'))
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-72px 0px -65% 0px' }
    )
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [groups, tools.length, needle])

  // Deep links (#op-…, #tool-…) point into content that renders after hydration
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }, [])

  const loginExample = `curl -X POST ${apiUrl}/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d '{"email":"you@example.com","password":"…"}'`
  const useExample = `curl ${apiUrl}/projects \\\n  -H "Authorization: Bearer $PLANVAS_TOKEN"`
  const errorExample = JSON.stringify(
    { error: { status: 400, message: 'Invalid input', details: [{ path: 'percentage', message: 'Too big: expected number to be <=100' }] } },
    null,
    2
  )

  const concepts = [
    { title: t('docs', 'conceptSlots'), text: t('docs', 'conceptSlotsText') },
    { title: t('docs', 'conceptPermissions'), text: t('docs', 'conceptPermissionsText') },
    { title: t('docs', 'conceptLive'), text: t('docs', 'conceptLiveText') },
    { title: t('docs', 'conceptErrors'), text: t('docs', 'conceptErrorsText') },
  ]

  const nav = (
    <nav className="space-y-4">
      {!needle && (
        <div className="space-y-0.5">
          <NavLink href="#overview" active={active === 'overview'}>{t('docs', 'navOverview')}</NavLink>
          <NavLink href="#auth" active={active === 'auth'}>{t('docs', 'navAuth')}</NavLink>
          <NavLink href="#concepts" active={active === 'concepts'}>{t('docs', 'navConcepts')}</NavLink>
        </div>
      )}
      {groups.length > 0 && (
        <div>
          <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{t('docs', 'navRest')}</p>
          <div className="space-y-0.5">
            {groups.map(group => (
              <NavLink key={group.tag} href={`#tag-${slug(group.tag)}`} active={active === `tag-${slug(group.tag)}`} count={group.ops.length}>
                {group.tag}
              </NavLink>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faded">{t('docs', 'navMcp')}</p>
        <div className="space-y-0.5">
          {!needle && <NavLink href="#mcp-setup" active={active === 'mcp-setup'}>{t('docs', 'navMcpSetup')}</NavLink>}
          {tools.length > 0 && (
            <NavLink href="#mcp-tools" active={active === 'mcp-tools'} count={tools.length}>
              {t('docs', 'navMcpTools')}
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen">
      <Header showProjectsLink showNewProject={false} />
      <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 flex-shrink-0 space-y-4 overflow-y-auto py-6 lg:block">
          <SearchBox value={query} onChange={setQuery} />
          {nav}
        </aside>

        <main className="min-w-0 flex-1 space-y-12 py-8">
          <div className="lg:hidden">
            <SearchBox value={query} onChange={setQuery} />
          </div>

          {!needle && (
            <>
              <Section id="overview">
                <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                  <h1 className="font-hand text-3xl text-ink">{t('docs', 'title')}</h1>
                  <span className="mb-1 font-mono text-xs text-ink-faded">OpenAPI {spec.openapi} · MCP</span>
                </div>
                <p className="mt-1 text-sm text-ink-faded">{t('docs', 'subtitle')}</p>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-light">{t('docs', 'overviewText')}</p>
                <dl className="mt-4 grid gap-px overflow-hidden rounded-md border border-paper-lines bg-paper-lines sm:grid-cols-3">
                  <Fact label={t('docs', 'baseUrl')} value={apiUrl} copy />
                  <Fact label={t('docs', 'mcpUrl')} value={mcpUrl} copy />
                  <Fact label={t('docs', 'version')} value={spec.info.version} />
                </dl>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a href="/api/v1/openapi.json" download="planvas-openapi.json" className="btn-notebook text-sm">
                    <Download size={15} />
                    {t('docs', 'downloadSpec')}
                  </a>
                  <span className="text-xs text-ink-faded">{t('docs', 'specHint')}</span>
                </div>
              </Section>

              <Section id="auth" title={t('docs', 'navAuth')}>
                <p className="mb-4 max-w-3xl text-sm leading-relaxed text-ink-light">{t('docs', 'authText')}</p>
                <div className="grid gap-4 xl:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-ink-light">{t('docs', 'authStepLogin')}</p>
                    <CodeBlock code={loginExample} language="shell" />
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-ink-light">{t('docs', 'authStepUse')}</p>
                    <CodeBlock code={useExample} language="shell" />
                  </div>
                </div>
                <div className="mt-4">
                  <SessionToken token={token} />
                </div>
              </Section>

              <Section id="concepts" title={t('docs', 'navConcepts')}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {concepts.map(c => (
                    <div key={c.title} className="rounded-md border border-paper-lines bg-surface p-3">
                      <p className="text-sm font-semibold text-ink">{c.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-light">{c.text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid gap-3 xl:grid-cols-2">
                  <CodeBlock code={errorExample} language="json" />
                  <ul className="divide-y divide-paper-lines rounded-md border border-paper-lines bg-surface text-[13px]">
                    {[
                      ['400', 'Invalid input or operation not allowed'],
                      ['401', 'Missing, invalid or expired token'],
                      ['404', 'Not found, or no access'],
                      ['500', 'Unexpected server error'],
                    ].map(([code, text]) => (
                      <li key={code} className="flex gap-3 px-3 py-2">
                        <span className="font-mono font-semibold text-ink">{code}</span>
                        <span className="text-ink-light">{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Section>
            </>
          )}

          {groups.map(group => (
            <Section key={group.tag} id={`tag-${slug(group.tag)}`}>
              <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
                <h2 className="font-hand text-2xl text-ink">{group.tag}</h2>
                {group.description && <p className="text-sm text-ink-faded">{group.description}</p>}
              </div>
              <div className="space-y-2">
                {group.ops.map(entry => (
                  <EndpointItem key={`${entry.method} ${entry.path}`} entry={entry} doc={spec} origin={origin} token={token} />
                ))}
              </div>
            </Section>
          ))}

          {!needle && (
            <Section id="mcp-setup" title={t('docs', 'navMcp')}>
              <McpSetup mcp={mcp} mcpUrl={mcpUrl} token={token} />
            </Section>
          )}

          {tools.length > 0 && (
            <Section id="mcp-tools" title={needle ? `MCP · ${t('docs', 'navMcpTools')}` : t('docs', 'navMcpTools')}>
              <p className="mb-3 text-sm text-ink-faded">{t('docs', 'mcpToolsText')}</p>
              <McpTools tools={tools} doc={spec} />
            </Section>
          )}

          {needle && groups.length === 0 && tools.length === 0 && (
            <p className="py-12 text-center text-sm text-ink-faded">{t('docs', 'noResults')}</p>
          )}
        </main>
      </div>
    </div>
  )
}

export function ApiDocs({ spec, mcp }: { spec: OpenApiDoc; mcp: McpDescription }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink-blue border-t-transparent" />
      </div>
    )
  }
  if (!isAuthenticated) return <LoginScreen />
  return <DocsContent spec={spec} mcp={mcp} />
}
