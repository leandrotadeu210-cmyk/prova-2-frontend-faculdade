import loadModules, { toMapByName } from './loadModules.js'

/** app/Tools: lista de Tools (nomes únicos) */
export default async function loadTools(folder) {
    return Object.values(toMapByName(await loadModules(folder), 'Tool'))
}
