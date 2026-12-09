import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Varre uma pasta (e as subpastas) e importa o export default de cada .js que tenha handle().
 * É a base dos loaders: o entrypoint não conhece nenhuma unidade; unidade nova = arquivo novo.
 */
export default async function loadModules(folder) {
    const entries = await fs.readdir(folder, { withFileTypes: true })
    const units = []

    for (const entry of entries) {
        const fullPath = path.join(folder, entry.name)

        if (entry.isDirectory()) {
            units.push(...await loadModules(fullPath))
            continue
        }

        if (!entry.name.endsWith('.js')) {
            continue
        }

        const { default: unit } = await import(pathToFileURL(fullPath).href)

        if (!unit || typeof unit.handle !== 'function') {
            continue
        }

        units.push({ ...unit, file: fullPath })
    }

    return units
}

/** Monta o mapa nome → unidade e recusa nomes repetidos */
export const toMapByName = (units, kind) => units.reduce((map, unit) => {
    if (map[unit.name]) {
        throw new Error(`${kind} duplicado: ${unit.name} (${unit.file})`)
    }

    return { ...map, [unit.name]: unit }
}, {})
