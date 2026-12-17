'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { resolveSchema, typeLabel, unwrapNullable, type JsonSchema, type OpenApiDoc } from './openapi'
import { InlineText } from './primitives'

/** Object schema behind refs, nullability and arrays - the thing that has fields. */
function fieldsOf(schema: JsonSchema | undefined, doc: OpenApiDoc): JsonSchema | null {
  let current = resolveSchema(schema, doc)
  for (let i = 0; current && i < 5; i++) {
    current = resolveSchema(unwrapNullable(current).schema, doc)
    if (!current) return null
    if (current.type === 'array' && current.items) {
      current = resolveSchema(current.items, doc)
      continue
    }
    return current.properties && Object.keys(current.properties).length > 0 ? current : null
  }
  return null
}

function constraints(schema: JsonSchema): string[] {
  const { schema: s } = unwrapNullable(schema)
  const list: string[] = []
  if (s.enum) list.push(s.enum.map(v => JSON.stringify(v)).join(' · '))
  if (s.minimum !== undefined) list.push(`≥ ${s.minimum}`)
  if (s.exclusiveMinimum !== undefined) list.push(`> ${s.exclusiveMinimum}`)
  if (s.maximum !== undefined) list.push(`≤ ${s.maximum}`)
  if (s.exclusiveMaximum !== undefined) list.push(`< ${s.exclusiveMaximum}`)
  if (s.minLength !== undefined && s.minLength > 1) list.push(`min. ${s.minLength} chars`)
  if (s.maxLength !== undefined) list.push(`max. ${s.maxLength} chars`)
  if (s.minItems !== undefined && s.minItems > 0) list.push(`min. ${s.minItems} items`)
  if (s.maxItems !== undefined) list.push(`max. ${s.maxItems} items`)
  if (s.pattern && !s.format) list.push(`/${s.pattern}/`)
  if (s.default !== undefined) list.push(`default ${JSON.stringify(s.default)}`)
  return list
}

function PropertyRow({
  name,
  schema,
  required,
  doc,
  depth,
}: {
  name: string
  schema: JsonSchema
  required: boolean
  doc: OpenApiDoc
  depth: number
}) {
  const { t } = useTranslation()
  const nested = fieldsOf(schema, doc)
  const [open, setOpen] = useState(depth < 1)
  const description = schema.description ?? unwrapNullable(schema).schema.description ?? resolveSchema(schema, doc)?.description

  return (
    <li className="py-2.5">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <code className="font-mono text-[13px] font-semibold text-ink">{name}</code>
        <span className="font-mono text-xs text-ink-light">{typeLabel(schema, doc)}</span>
        {required && <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-red">{t('docs', 'required')}</span>}
      </div>
      {description && <InlineText text={description} className="mt-0.5 block text-[13px] text-ink-light" />}
      {constraints(schema).length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {constraints(schema).map(c => (
            <span key={c} className="rounded bg-paper-warm px-1.5 py-px font-mono text-[11px] text-ink-light break-all">
              {c}
            </span>
          ))}
        </div>
      )}
      {nested && (
        <div className="mt-1.5">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 text-xs text-ink-blue hover:underline"
          >
            <ChevronRight size={12} className={cn('transition-transform', open && 'rotate-90')} />
            {open ? t('docs', 'hideFields') : t('docs', 'showFields')}
          </button>
          {open && <SchemaFields schema={nested} doc={doc} depth={depth + 1} className="mt-1 ml-1.5 border-l border-paper-lines pl-3" />}
        </div>
      )}
    </li>
  )
}

function SchemaFields({ schema, doc, depth, className }: { schema: JsonSchema; doc: OpenApiDoc; depth: number; className?: string }) {
  const required = new Set(schema.required ?? [])
  return (
    <ul className={cn('divide-y divide-paper-lines/70', className)}>
      {Object.entries(schema.properties ?? {}).map(([name, prop]) => (
        <PropertyRow key={name} name={name} schema={prop} required={required.has(name)} doc={doc} depth={depth} />
      ))}
    </ul>
  )
}

/** Field list for a request/response/tool schema. */
export function SchemaView({ schema, doc, emptyText }: { schema: JsonSchema | undefined; doc: OpenApiDoc; emptyText?: string }) {
  const fields = fieldsOf(schema, doc)
  const resolved = resolveSchema(schema, doc)
  if (!fields) {
    return emptyText ? (
      <p className="text-[13px] text-ink-faded">{emptyText}</p>
    ) : (
      <p className="font-mono text-xs text-ink-light">{resolved ? typeLabel(resolved, doc) : 'any'}</p>
    )
  }
  const isArray = resolved && unwrapNullable(resolved).schema.type === 'array'
  return (
    <div>
      {isArray && schema && <p className="mb-1 font-mono text-xs text-ink-light">{typeLabel(schema, doc)}</p>}
      <SchemaFields schema={fields} doc={doc} depth={0} />
    </div>
  )
}
