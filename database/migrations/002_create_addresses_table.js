// 1×N: o endereço aponta para o usuário (chave estrangeira id_user)
export async function up(db) {
    await db.query(`
        CREATE TABLE addresses (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            label VARCHAR(60) NOT NULL,
            street VARCHAR(180) NOT NULL,
            district VARCHAR(120) NOT NULL,
            city VARCHAR(120) NOT NULL,
            state CHAR(2) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX addresses_id_user_index ON addresses (id_user)')
}

export async function down(db) {
    await db.query('DROP TABLE addresses')
}
