import { createJob } from '../../utils/job.js'
import UserSearchService from '../Services/UserSearchService.js'

/**
 * Fila sync-elastic: o ÚNICO lugar que escreve no índice "users" do Elasticsearch.
 * Despachado pelo UserService (cadastro, edição, foto, exclusão) e pelo Command reindex.
 * O payload leva só o id; o Service lê o estado atual no Postgres e espelha no índice.
 */
export default createJob({
    name: 'SyncElasticJob',
    queue: 'sync-elastic',
    handle: async ({ id }) => {
        const result = await UserSearchService.sync(id)

        console.log(`SyncElasticJob: usuário ${id} → ${result}`)
    }
})
