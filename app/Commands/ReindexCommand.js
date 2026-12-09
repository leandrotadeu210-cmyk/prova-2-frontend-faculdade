import { createCommand } from '../../utils/command.js'
import UserService from '../Services/UserService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import sequelize from '../../database/connections/sequelize.js'
import rabbit from '../../database/connections/rabbit.js'

/**
 * reindex: lê os usuários do Postgres e despacha UM SyncElasticJob por registro na fila sync-elastic.
 * O Command não toca no Elasticsearch: quem indexa é o worker (sem o worker no ar, o índice não muda).
 */
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por usuário (o worker sync-elastic indexa no Elasticsearch)',
    handle: async () => {
        const ids = await UserService.allIds()

        // Uma conexão só para todos os dispatches (aberta aqui, fechada no fim)
        await rabbit.connect()

        for (const id of ids) {
            await SyncElasticJob.dispatch({ id })
        }

        console.log(`✓ ${ids.length} SyncElasticJob despachados na fila sync-elastic`)

        await rabbit.close()
        await sequelize.close()
    }
})
