import './bootstrap.js'
import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

/**
 * Entrypoint do worker. Unidade de execução: Job (app/Jobs). Consome UMA fila (--queue);
 * cada fila tem o seu container. O worker não conhece nenhum Job: o loader varre a pasta.
 */
const program = new Command()
    .name('worker')
    .description('Worker RabbitMQ: executa os Jobs de uma fila')
    .requiredOption('--queue <queue>', 'Nome da fila (save-message, sync-elastic...)')
    .parse(process.argv)

const { queue } = program.opts()
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'Jobs')
const jobs = await loadJobs(folder)

const shutdown = async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await rabbit.connect()

console.log(`Worker iniciado. Aguardando mensagens na fila: ${queue} (Jobs conhecidos: ${Object.keys(jobs).join(', ')})`)

await rabbit.consume(queue, async (msg) => {
    try {
        const { job: name, payload } = JSON.parse(msg.content.toString())
        const job = jobs[name]

        if (!job) {
            console.error(`Job desconhecido na fila ${queue}: ${name}`)
            return
        }

        await job.handle(payload)
        console.log(`Job executado: ${name}`)
    } catch (error) {
        console.error(`Erro ao executar Job da fila ${queue}:`, error)
    }
})
