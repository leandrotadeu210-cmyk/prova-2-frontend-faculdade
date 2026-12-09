import { createCommand } from '../../utils/command.js'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable, migrationFiles, importMigration, runInTransaction } from '../../utils/migrations.js'

/** migrate: cria as tabelas de todas as entidades (users, addresses, courses, a pivô user_courses e messages) */
export default createCommand({
    name: 'migrate',
    description: 'Executa as migrations pendentes',
    handle: async () => {
        await ensureMigrationsTable(postgres)

        const { rows } = await postgres.query('SELECT name, batch FROM migrations')
        const executed = new Set(rows.map((row) => row.name))
        const pending = (await migrationFiles()).filter((file) => !executed.has(file))

        if (pending.length === 0) {
            console.log('Nenhuma migration pendente.')
            await postgres.close()
            return
        }

        const batch = Math.max(0, ...rows.map((row) => row.batch)) + 1

        for (const file of pending) {
            const migration = await importMigration(file)

            await runInTransaction(postgres, async (client) => {
                await migration.up(client)
                await client.query('INSERT INTO migrations (name, batch) VALUES ($1, $2)', [file, batch])
            })

            console.log(`Executada: ${file}`)
        }

        console.log('Migrations finalizadas.')
        await postgres.close()
    }
})
