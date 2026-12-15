import 'dotenv/config'
import express from 'express'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { loadTools } from './utils/loaders.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const TOOLS_DIR = resolve(__dirname, 'app/Tools')

const tools = await loadTools(TOOLS_DIR)
console.log(`[mcp] ${tools.length} tools carregadas:`, tools.map(t => t.name))

// um McpServer por requisição (modo stateless), com todas as Tools do loader
const buildServer = () => {
    const server = new McpServer({ name: 'clinica-mcp', version: '1.0.0' })
    for (const tool of tools) {
        server.tool(tool.name, tool.description, tool.schema?.shape ?? {}, async (args) => {
            const result = await tool.handle(args)
            return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
        })
    }
    return server
}

const app = express()
app.use(express.json())

app.post('/mcp', async (request, response) => {
    const server = buildServer()
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    response.on('close', () => {
        transport.close()
        server.close()
    })
    try {
        await server.connect(transport)
        await transport.handleRequest(request, response, request.body)
    } catch (error) {
        console.error('[mcp] Erro:', error)
        if (!response.headersSent) {
            response.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Erro interno' }, id: null })
        }
    }
})

const PORT = process.env.MCP_PORT || 3002
app.listen(PORT, () => console.log(`[mcp] Escutando em http://0.0.0.0:${PORT}/mcp`))
