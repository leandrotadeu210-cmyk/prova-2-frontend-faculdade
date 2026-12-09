/**
 * Fábrica de Command (unidade de execução do _command.js).
 * name: o que se digita no terminal (migrate, seed, reindex); handle(): o trabalho.
 */
export function createCommand({ name, description, options = [], handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle() válido.`)
    }

    return { name, description: description ?? '', options, handle }
}
