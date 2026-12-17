/** Minimal OpenAPI / JSON Schema shapes the docs page reads. */

export interface JsonSchema {
  $ref?: string
  type?: string | string[]
  format?: string
  description?: string
  properties?: Record<string, JsonSchema>
  required?: string[]
  items?: JsonSchema
  anyOf?: JsonSchema[]
  oneOf?: JsonSchema[]
  allOf?: JsonSchema[]
  enum?: unknown[]
  const?: unknown
  default?: unknown
  example?: unknown
  examples?: unknown[]
  minimum?: number
  maximum?: number
  exclusiveMinimum?: number
  exclusiveMaximum?: number
  minLength?: number
  maxLength?: number
  minItems?: number
  maxItems?: number
  pattern?: string
}

export interface Parameter {
  name: string
  in: 'path' | 'query'
  required: boolean
  description?: string
  schema: JsonSchema
}

export interface MediaType {
  schema: JsonSchema
  example?: unknown
}

export interface Operation {
  operationId: string
  tags: string[]
  summary: string
  description?: string
  security?: unknown[]
  parameters: Parameter[]
  requestBody?: { required: boolean; content: Record<string, MediaType> }
  responses: Record<string, { description: string; content?: Record<string, MediaType> }>
}

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

export interface OpenApiDoc {
  openapi: string
  info: { title: string; version: string; description?: string }
  tags: Array<{ name: string; description?: string }>
  paths: Record<string, Partial<Record<HttpMethod, Operation>>>
  components: { schemas: Record<string, JsonSchema> }
}

export interface OperationEntry {
  method: HttpMethod
  path: string
  op: Operation
}

const METHOD_ORDER: HttpMethod[] = ['get', 'post', 'put', 'patch', 'delete']

/** Operations grouped by tag, in the tag order of the document. */
export function operationsByTag(doc: OpenApiDoc): Array<{ tag: string; description?: string; ops: OperationEntry[] }> {
  const all: OperationEntry[] = []
  for (const [path, item] of Object.entries(doc.paths)) {
    for (const method of METHOD_ORDER) {
      const op = item[method]
      if (op) all.push({ method, path, op })
    }
  }
  return doc.tags.map(tag => ({
    tag: tag.name,
    description: tag.description,
    ops: all.filter(entry => entry.op.tags.includes(tag.name)),
  }))
}

export function refName(ref: string): string {
  return ref.split('/').pop() ?? ref
}

export function resolveSchema(schema: JsonSchema | undefined, doc: OpenApiDoc): JsonSchema | undefined {
  let current = schema
  for (let i = 0; current?.$ref && i < 10; i++) {
    current = doc.components.schemas[refName(current.$ref)]
  }
  return current
}

/** The non-null branch of `anyOf: [X, {type: null}]` / `type: [X, "null"]`. */
export function unwrapNullable(schema: JsonSchema): { schema: JsonSchema; nullable: boolean } {
  const variants = schema.anyOf ?? schema.oneOf
  if (variants) {
    const rest = variants.filter(v => v.type !== 'null')
    if (rest.length === 1 && rest.length < variants.length) {
      return { schema: { ...rest[0], description: schema.description ?? rest[0].description }, nullable: true }
    }
  }
  if (Array.isArray(schema.type) && schema.type.includes('null')) {
    const types = schema.type.filter(t => t !== 'null')
    return { schema: { ...schema, type: types.length === 1 ? types[0] : types }, nullable: true }
  }
  return { schema, nullable: false }
}

export function typeLabel(schema: JsonSchema, doc: OpenApiDoc): string {
  if (schema.$ref) return refName(schema.$ref)
  const { schema: inner, nullable } = unwrapNullable(schema)
  const suffix = nullable ? ' | null' : ''
  if (inner !== schema) return typeLabel(inner, doc) + suffix

  const variants = schema.anyOf ?? schema.oneOf
  if (variants) return variants.map(v => typeLabel(v, doc)).join(' | ')
  if (schema.const !== undefined) return JSON.stringify(schema.const)
  if (schema.enum) return 'enum'

  const type = Array.isArray(schema.type) ? schema.type.join(' | ') : schema.type
  if (type === 'array') return `${schema.items ? typeLabel(schema.items, doc) : 'any'}[]`
  if (!type) return 'any'
  return schema.format ? `${type} (${schema.format})` : type
}

/** A plausible example value for a schema, preferring examples declared in it. */
export function exampleFor(schema: JsonSchema | undefined, doc: OpenApiDoc, depth = 0): unknown {
  if (!schema || depth > 8) return null
  if (schema.$ref) return exampleFor(resolveSchema(schema, doc), doc, depth + 1)
  if (schema.example !== undefined) return schema.example
  if (schema.examples?.length) return schema.examples[0]
  if (schema.const !== undefined) return schema.const
  if (schema.default !== undefined) return schema.default
  if (schema.enum?.length) return schema.enum[0]

  const { schema: inner, nullable } = unwrapNullable(schema)
  if (nullable) {
    const declared = inner.$ref || inner.examples?.length || inner.example !== undefined || inner.enum
    return declared ? exampleFor(inner, doc, depth + 1) : null
  }
  const variants = schema.anyOf ?? schema.oneOf
  if (variants?.length) return exampleFor(variants[0], doc, depth + 1)

  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type
  switch (type) {
    case 'object': {
      const result: Record<string, unknown> = {}
      for (const [key, prop] of Object.entries(schema.properties ?? {})) {
        result[key] = exampleFor(prop, doc, depth + 1)
      }
      return result
    }
    case 'array':
      return schema.items ? [exampleFor(schema.items, doc, depth + 1)] : []
    case 'string':
      if (schema.format === 'date') return '2027-03-01'
      if (schema.format === 'date-time') return '2027-03-01T09:00:00Z'
      if (schema.format === 'email') return 'anna@example.com'
      return 'string'
    case 'integer':
    case 'number': {
      const low = schema.minimum ?? schema.exclusiveMinimum ?? 0
      const high = schema.maximum ?? schema.exclusiveMaximum
      if (high !== undefined) return Math.round((low + high) / 2)
      return type === 'integer' ? Math.max(1, Math.ceil(low)) : low
    }
    case 'boolean':
      return false
    default:
      return null
  }
}

export function isPublic(op: Operation): boolean {
  return Array.isArray(op.security) && op.security.length === 0
}

/** "/projects/{id}/tasks" -> "PROJECT_ID": placeholders named after the collection before them. */
export function placeholderFor(path: string, param: string): string {
  if (param === 'userId') return 'USER_ID'
  const segments = path.split('/')
  const index = segments.indexOf(`{${param}}`)
  const collection = index > 0 ? segments[index - 1] : param
  return `${collection.replace(/s$/, '').replace(/-/g, '_').toUpperCase()}_ID`
}

export interface SnippetRequest {
  method: HttpMethod
  url: string
  body?: unknown
  auth: boolean
  /** Response is plain text (CSV) instead of JSON */
  text?: boolean
}

const TOKEN_VAR = 'PLANVAS_TOKEN'

export function curlSnippet({ method, url, body, auth }: SnippetRequest): string {
  const lines = [`curl -X ${method.toUpperCase()} "${url}"`]
  if (auth) lines.push(`  -H "Authorization: Bearer $${TOKEN_VAR}"`)
  if (body !== undefined) {
    lines.push(`  -H "Content-Type: application/json"`)
    lines.push(`  -d '${JSON.stringify(body).replace(/'/g, "'\\''")}'`)
  }
  return lines.join(' \\\n')
}

export function jsSnippet({ method, url, body, auth, text }: SnippetRequest): string {
  const headers: string[] = []
  if (auth) headers.push(`    Authorization: \`Bearer \${process.env.${TOKEN_VAR}}\`,`)
  if (body !== undefined) headers.push(`    'Content-Type': 'application/json',`)
  const options = [`  method: '${method.toUpperCase()}',`]
  if (headers.length) options.push(`  headers: {\n${headers.join('\n')}\n  },`)
  if (body !== undefined) {
    const json = JSON.stringify(body, null, 2).replace(/\n/g, '\n  ')
    options.push(`  body: JSON.stringify(${json}),`)
  }
  return `const res = await fetch('${url}', {\n${options.join('\n')}\n})\nconst data = await res.${text ? 'text' : 'json'}()`
}

function pythonLiteral(value: unknown, indent = 0): string {
  const pad = '    '.repeat(indent + 1)
  const end = '    '.repeat(indent)
  if (value === null) return 'None'
  if (value === true) return 'True'
  if (value === false) return 'False'
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    return `[\n${value.map(v => pad + pythonLiteral(v, indent + 1)).join(',\n')},\n${end}]`
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return '{}'
    return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${pythonLiteral(v, indent + 1)}`).join(',\n')},\n${end}}`
  }
  return JSON.stringify(value)
}

export function pythonSnippet({ method, url, body, auth, text }: SnippetRequest): string {
  const lines = ['import os', 'import requests', '']
  const args = [`    "${url}",`]
  if (auth) args.push(`    headers={"Authorization": f"Bearer {os.environ['${TOKEN_VAR}']}"},`)
  if (body !== undefined) args.push(`    json=${pythonLiteral(body, 1)},`)
  lines.push(`res = requests.${method}(\n${args.join('\n')}\n)`)
  lines.push('res.raise_for_status()')
  lines.push(text ? 'data = res.text' : 'data = res.json()')
  return lines.join('\n')
}
