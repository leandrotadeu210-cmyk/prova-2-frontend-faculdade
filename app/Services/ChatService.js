import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'
import EnrollmentService from './EnrollmentService.js'
import HttpError from '../../utils/HttpError.js'

export const MAX_TEXT_LENGTH = 500

/** Limpa o texto da mensagem (vazio vira string vazia, e quem chama ignora) */
export const cleanText = (text) => String(text ?? '').trim().slice(0, MAX_TEXT_LENGTH)

/** Grava a mensagem no Postgres: chamado SÓ pelo SaveMessageJob (worker da fila save-message) */
const saveMessage = async ({ courseId, userId, text, sentAt }) => {
    const message = await MessageModel.create({
        id_course: courseId,
        id_user: userId,
        text: cleanText(text),
        sent_at: new Date(sentAt ?? Date.now())
    })

    return message.toJSON()
}

/** Últimas mensagens da sala, devolvidas da mais antiga para a mais nova (ordem de leitura) */
const lastMessages = async (courseId, limit = 50) => {
    const messages = await MessageModel.findAll({
        where: { id_course: courseId },
        include: [{ model: UserModel, as: 'user', attributes: ['id', 'name'] }],
        order: [['sent_at', 'DESC'], ['id', 'DESC']],
        limit: Math.min(200, Math.max(1, Number(limit) || 50))
    })

    return messages.map((message) => message.toJSON()).reverse()
}

/** Histórico pela API: só para quem está matriculado no curso */
const historyFor = async (userId, courseId, limit) => {
    const isAllowed = await EnrollmentService.isEnrolled(userId, courseId)

    if (!isAllowed) {
        throw new HttpError(403, 'Você não está matriculado neste curso')
    }

    return lastMessages(courseId, limit)
}

export default { saveMessage, lastMessages, historyFor, cleanText }
