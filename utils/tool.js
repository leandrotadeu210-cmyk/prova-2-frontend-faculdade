/**
 * Fábrica de Tool (unidade de execução do _mcp.js).
 * name: snake_case, é o que a IA chama. description: o "prompt" da Tool (quando usar e quando NÃO usar).
 * input: schema zod dos argumentos (cada um com .describe()). handle(args): devolve um objeto.
 */
export function createTool({ name, description, input = {}, handle }) {
    if (!name || typeof name !== 'string' || !/^[a-z][a-z0-9_]*$/.test(name)) {
        throw new Error('Tool precisa de um name em snake_case.')
    }

    if (!description || typeof description !== 'string') {
        throw new Error(`Tool ${name} precisa de uma description: é ela que a IA lê para escolher a Tool.`)
    }

    if (typeof handle !== 'function') {
        throw new Error(`Tool ${name} precisa receber um handle(args) válido.`)
    }

    return { name, description, input, handle }
}
