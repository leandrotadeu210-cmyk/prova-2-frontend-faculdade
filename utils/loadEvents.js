import loadModules, { toMapByName } from './loadModules.js'

/** app/Events (com subpastas por domínio): mapa nome do Event → Event */
export default async function loadEvents(folder) {
    return toMapByName(await loadModules(folder), 'Event')
}
