import type { Metadata } from 'next'
import { ApiDocs } from '@/components/docs/api-docs'
import type { OpenApiDoc } from '@/components/docs/openapi'
import { describeMcpServer } from '@/server/mcp-docs'
import { buildOpenApiDocument } from '@/server/openapi'

export const metadata: Metadata = {
  title: 'Planvas – API & MCP',
  robots: { index: false },
}

export default async function DocsPage() {
  const spec = buildOpenApiDocument() as unknown as OpenApiDoc
  const mcp = await describeMcpServer()
  return <ApiDocs spec={spec} mcp={mcp} />
}
