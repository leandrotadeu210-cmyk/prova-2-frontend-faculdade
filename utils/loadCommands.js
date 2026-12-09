import loadModules, { toMapByName } from './loadModules.js'

/** app/Commands: registra cada Command no programa do commander */
export default async function loadCommands(folder, program) {
    const commands = Object.values(toMapByName(await loadModules(folder), 'Command'))

    for (const definition of commands) {
        const command = program.command(definition.name).description(definition.description)

        for (const option of definition.options) {
            command.option(...option)
        }

        command.action(async (...args) => {
            try {
                await definition.handle(...args)
                process.exit(0)
            } catch (error) {
                console.error(error)
                process.exit(1)
            }
        })
    }

    return commands
}
