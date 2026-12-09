import './bootstrap.js'
import { Command } from 'commander'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import loadTools from './utils/loadTools.js'

/**
 * Entrypoint MCP. Unidade de execução: Tool (app/Tools). Uma IA (Claude, Cursor...) conecta em
 * http://localhost:3003/mcp e chama as Tools; cada Tool reaproveita um Service (a regra não é copiada).
 */
const program = new Command()
    .name('mcp')
    .option('--transport <transport>', '"http" (rede) ou "stdio" (processo local)', 'http')
    .option('--port <port>', 'Porta do servidor MCP (transporte http)', '3003')
    .parse(process.argv)

const { transport, port } = program.opts()
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'Tools')
const tools = await loadTools(folder)

// No stdio a saída padrão é do protocolo: log só no stderr
const log = (...args) => console.error(...args)

const createMcpServer = () => {
    const server = new McpServer({ name: 'faculdade', version: '1.0.0' })

    for (const tool of tools) {
        server.registerTool(tool.name, { description: tool.description, inputSchema: tool.input }, async (args) => {
            try {
                const result = await tool.handle(args)
                return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
            } catch (error) {
                log(`Erro na Tool ${tool.name}:`, error)
                return { isError: true, content: [{ type: 'text', text: `Erro ao executar ${tool.name}: ${error.message}` }] }
            }
        })
    }

    return server
}

if (transport === 'stdio') {
    await createMcpServer().connect(new StdioServerTransport())
    log(`MCP (stdio) pronto com ${tools.length} Tools`)
}

if (transport !== 'stdio') {
    const app = express()
    app.use(express.json())

    // Sem sessão: cada POST /mcp (JSON-RPC) é independente
    app.post('/mcp', async (request, response) => {
        const server = createMcpServer()
        const httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

        response.on('close', () => {
            httpTransport.close()
            server.close()
        })

        await server.connect(httpTransport)
        await httpTransport.handleRequest(request, response, request.body)
    })

    app.all('/mcp', (request, response) => {
        response.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Método não permitido' }, id: null })
    })

    app.listen(Number(port), () => log(`MCP (http) pronto com ${tools.length} Tools em http://0.0.0.0:${port}/mcp: ${tools.map((tool) => tool.name).join(', ')}`))
}
