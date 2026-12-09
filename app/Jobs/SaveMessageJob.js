import { createJob } from '../../utils/job.js'
import ChatService from '../Services/ChatService.js'

/**
 * Fila save-message: grava a mensagem do chat no Postgres.
 * Despachado pelo Event chat:message: o websocket só distribui; o trabalho de banco é do worker.
 */
export default createJob({
    name: 'SaveMessageJob',
    queue: 'save-message',
    handle: async ({ courseId, userId, text, sentAt }) => {
        const message = await ChatService.saveMessage({ courseId, userId, text, sentAt })

        console.log(`SaveMessageJob: mensagem ${message.id} do usuário ${userId} salva na sala ${courseId}`)
    }
})
