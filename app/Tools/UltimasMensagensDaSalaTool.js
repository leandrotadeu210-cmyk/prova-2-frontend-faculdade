import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ChatService from '../Services/ChatService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Mostra as últimas mensagens do chat da sala de um curso (autor, texto e horário), da mais antiga para a mais nova. ' +
        'Use quando perguntarem o que foi conversado na sala de um curso, o que alguém disse no chat ou qual foi a última mensagem. ' +
        'Precisa do id do curso (use listar_cursos para descobrir). NÃO use para listar alunos (use alunos_do_curso).',
    input: {
        curso_id: z.number().int().positive().describe('Id do curso cuja sala de chat será lida.'),
        limite: z.number().int().min(1).max(100).default(20).describe('Quantas mensagens devolver (1 a 100). Padrão: 20.')
    },
    handle: async ({ curso_id: courseId, limite }) => {
        const messages = await ChatService.lastMessages(courseId, limite)

        return {
            mensagens: messages.map(({ text, sent_at: sentAt, user }) => ({ autor: user?.name ?? 'desconhecido', texto: text, enviada_em: sentAt }))
        }
    }
})
