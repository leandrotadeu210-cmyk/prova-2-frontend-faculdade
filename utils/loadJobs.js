import loadModules, { toMapByName } from './loadModules.js'

/** app/Jobs: mapa nome do Job → Job */
export default async function loadJobs(folder) {
    return toMapByName(await loadModules(folder), 'Job')
}
