import { Sequelize } from 'sequelize'

/**
 * Conexão do Sequelize com o Postgres. O host é o alias da data-network (postgres_host):
 * o Postgres não tem porta publicada, então só quem está na rede de dados alcança.
 */
const sequelize = new Sequelize(
    process.env.POSTGRES_DB,
    process.env.POSTGRES_USER,
    process.env.POSTGRES_PASSWORD,
    {
        host: process.env.POSTGRES_HOST ?? 'postgres_host',
        port: Number(process.env.POSTGRES_PORT ?? 5432),
        dialect: 'postgres',
        logging: false
    }
)

export default sequelize
