import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Fábrica de Job (unidade de execução do _worker.js).
 * name: o nome que viaja na mensagem; queue: a fila (cada fila tem o seu container worker);
 * handle(payload): o trabalho, que só enxerga o payload e chama um Service.
 * dispatch(payload): entrega o Job na fila e segue (quem executa é o worker).
 */
export function createJob({ name, queue, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (!queue || typeof queue !== 'string') {
        throw new Error(`Job ${name} precisa receber a queue (fila) em que roda.`)
    }

    if (typeof handle !== 'function') {
        throw new Error(`Job ${name} precisa receber um handle(payload) válido.`)
    }

    const dispatch = async (payload = {}) => {
        // Só fecha a conexão que o próprio dispatch abriu (no websocket ela já está aberta e é compartilhada)
        const wasConnected = rabbit.isConnected()

        try {
            await rabbit.publish(queue, { job: name, payload })
            jobsDispatched.inc({ job: name, queue })
        } finally {
            if (!wasConnected) {
                await rabbit.close()
            }
        }
    }

    return { name, queue, handle, dispatch }
}
