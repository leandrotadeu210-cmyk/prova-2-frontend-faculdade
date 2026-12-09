import { createCommand } from '../../utils/command.js'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable, importMigration, runInTransaction } from '../../utils/migrations.js'

/** migrate:rollback: desfaz o último lote de migrations (na ordem inversa) */
export default createCommand({
    name: 'migrate:rollback',
    description: 'Desfaz o último lote de migrations',
    handle: async () => {
        await ensureMigrationsTable(postgres)

        const { rows } = await postgres.query(`
            SELECT name FROM migrations
            WHERE batch = (SELECT MAX(batch) FROM migrations)
            ORDER BY id DESC
        `)

        for (const { name } of rows) {
            const migration = await importMigration(name)

            await runInTransaction(postgres, async (client) => {
                await migration.down(client)
                await client.query('DELETE FROM migrations WHERE name = $1', [name])
            })

            console.log(`Desfeita: ${name}`)
        }

        console.log(rows.length === 0 ? 'Nada para desfazer.' : 'Rollback finalizado.')
        await postgres.close()
    }
})
