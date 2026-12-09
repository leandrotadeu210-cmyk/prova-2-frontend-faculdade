import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const MIGRATIONS_DIR = path.resolve(process.cwd(), 'database', 'migrations')

export const ensureMigrationsTable = (db) => db.query(`
    CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        batch INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
`)

export const migrationFiles = async () => (await fs.readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.js')).sort()

export const importMigration = async (file) => import(pathToFileURL(path.join(MIGRATIONS_DIR, file)).href)

/** Roda up/down de uma migration dentro de uma transação, junto com o registro na tabela migrations */
export const runInTransaction = async (db, work) => {
    const client = await db.connect()

    try {
        await client.query('BEGIN')
        await work(client)
        await client.query('COMMIT')
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}
