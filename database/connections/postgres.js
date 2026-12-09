import pg from 'pg'

/**
 * Pool do Postgres para SQL puro (migrations e seed). O resto da aplicação usa o Sequelize.
 */
const pool = new pg.Pool({
    host: process.env.POSTGRES_HOST ?? 'postgres_host',
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD
})

export default {
    query: (sql, params = []) => pool.query(sql, params),
    connect: () => pool.connect(),
    close: () => pool.end()
}
