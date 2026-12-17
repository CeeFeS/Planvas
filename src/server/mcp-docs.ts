import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import type { Tool } from '@modelcontextprotocol/sdk/types.js'
import { createMcpServer } from './mcp'
import type { PlanvasContext } from './pocketbase-server'

export interface McpDescription {
  name: string
  version: string
  instructions: string
  tools: Tool[]
}

let cached: Promise<McpDescription> | null = null

/**
 * Asks the real MCP server for its tool list over an in-memory connection, so
 * the documentation shows exactly what clients get from `tools/list`.
 */
export function describeMcpServer(): Promise<McpDescription> {
  cached ??= (async () => {
    // Tools are only listed, never called, so no user context is needed
    const server = createMcpServer({} as PlanvasContext)
    const client = new Client({ name: 'planvas-docs', version: '1.0.0' })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await server.connect(serverTransport)
    await client.connect(clientTransport)
    try {
      const { tools } = await client.listTools()
      const info = client.getServerVersion()
      return {
        name: info?.name ?? 'planvas',
        version: info?.version ?? '',
        instructions: client.getInstructions() ?? '',
        tools,
      }
    } finally {
      await client.close()
      await server.close()
    }
  })()
  return cached
}
