import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createMcpServer } from '@/server/mcp'
import { authenticate } from '@/server/pocketbase-server'
import { errorResponse } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Stateless Streamable HTTP endpoint: every POST carries its own bearer token
 * and gets a fresh server, so no sessions have to be kept between requests.
 */
export async function POST(request: Request) {
  let ctx
  try {
    ctx = await authenticate(request)
  } catch (error) {
    return errorResponse(error)
  }

  const server = createMcpServer(ctx)
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  await server.connect(transport)
  try {
    return await transport.handleRequest(request)
  } finally {
    // JSON responses are fully built at this point
    void server.close()
  }
}

// Without sessions there is no server-initiated stream to open or close
function methodNotAllowed() {
  return Response.json(
    { jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null },
    { status: 405, headers: { Allow: 'POST' } }
  )
}

export const GET = methodNotAllowed
export const DELETE = methodNotAllowed
