import elastic from '../../database/connections/elastic.js'
import UserModel from '../Models/UserModel.js'
import { toPaginated } from '../../utils/pagination.js'
import { sleep } from '../../utils/sleep.js'

/**
 * Índice "users" do Elasticsearch. O Postgres é a fonte da verdade; o índice guarda só o que a busca usa.
 * Quem ESCREVE no índice é só o SyncElasticJob (worker da fila sync-elastic), chamando sync().
 * Quem LÊ é o SearchUserController e a Tool buscar_usuarios, chamando search().
 */
const INDEX = 'users'

/** Nada sensível entra no índice: sem senha, sem foto */
const toDocument = (user) => ({
    name: user.name,
    email: user.email,
    created_at: user.created_at
})

const WAIT_ATTEMPTS = 30
const WAIT_SECONDS = 3

/**
 * Na primeira subida o Elasticsearch leva de 20 a 60 s para ficar pronto: o worker espera por ele
 * em vez de perder o Job. Depois que respondeu uma vez, não pergunta de novo.
 */
const state = { isReady: false }

const waitForElastic = async () => {
    if (state.isReady) {
        return
    }

    for (const attempt of Array.from({ length: WAIT_ATTEMPTS }, (_, index) => index + 1)) {
        try {
            await elastic.get('/_cluster/health?wait_for_status=yellow&timeout=5s')
            state.isReady = true
            return
        } catch (error) {
            console.warn(`Elasticsearch ainda não respondeu (tentativa ${attempt}/${WAIT_ATTEMPTS}): ${error.message}`)
            await sleep(WAIT_SECONDS)
        }
    }

    throw new Error('Elasticsearch indisponível')
}

/** Espelha um usuário pelo id: existe no Postgres → upsert; não existe mais → remove */
const sync = async (id) => {
    await waitForElastic()

    const user = await UserModel.findByPk(id)

    if (!user) {
        const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, {
            validateStatus: (status) => status === 200 || status === 404
        })
        return data.result
    }

    const { data } = await elastic.put(`/${INDEX}/_doc/${user.id}?refresh=true`, toDocument(user))

    return data.result
}

/** Etapa 1 no Elastic (multi_match com tolerância a erro de digitação), etapa 2 no Postgres pelos ids */
const search = async (q, { page, limit }) => {
    const text = String(q ?? '').trim()

    if (!text) {
        return toPaginated({ page, limit, total: 0, data: [] })
    }

    const { status, data } = await elastic.post(`/${INDEX}/_search`, {
        _source: false,
        from: (page - 1) * limit,
        size: limit,
        track_total_hits: true,
        query: {
            multi_match: {
                query: text,
                fields: ['name^2', 'email'],
                fuzziness: 'AUTO'
            }
        }
    }, { validateStatus: (code) => code === 200 || code === 404 })

    // Índice ainda não existe (ninguém rodou o reindex): busca vazia, não erro
    if (status === 404) {
        return toPaginated({ page, limit, total: 0, data: [] })
    }

    const ids = data.hits.hits.map((hit) => Number(hit._id))
    const users = await UserModel.findAll({ where: { id: ids } })
    const byId = new Map(users.map((user) => [user.id, user.toJSON()]))

    // O WHERE IN não garante a ordem: volta para a ordem de relevância do Elastic
    const ordered = ids.map((id) => byId.get(id)).filter((user) => user !== undefined)

    return toPaginated({ page, limit, total: data.hits.total.value, data: ordered })
}

export default { INDEX, toDocument, sync, search }
