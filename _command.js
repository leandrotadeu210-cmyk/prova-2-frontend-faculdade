import './bootstrap.js'
import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import loadCommands from './utils/loadCommands.js'

/**
 * Entrypoint de comandos (container efêmero: docker compose run --rm nodecommand-container <comando>).
 * Unidade de execução: Command (app/Commands). Command novo = arquivo novo, sem mexer aqui.
 */
const program = new Command().name('command').description('Comandos da aplicação').version('1.0.0')
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'Commands')

await loadCommands(folder, program)

await program.parseAsync(process.argv)
