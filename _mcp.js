import 'dotenv/config'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { loadTools } from './utils/loaders.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const TOOLS_DIR = resolve(__dirname, 'app/Tools')

const server = new McpServer({
    name: 'clinica-mcp',
    version: '1.0.0',
})

const tools = await loadTools(TOOLS_DIR)

for (const tool of tools) {
    server.tool(tool.name, tool.description, tool.schema?.shape ?? {}, async (args) => {
        const result = await tool.handle(args)
        return {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        }
    })
}

console.log(`[mcp] ${tools.length} tools registradas:`, tools.map(t => t.name))

const transport = new StdioServerTransport()
await server.connect(transport)
