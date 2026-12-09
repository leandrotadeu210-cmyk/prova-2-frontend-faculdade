export async function up(db) {
    await db.query(`
        CREATE TABLE courses (
            id SERIAL PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            professor VARCHAR(120) NOT NULL,
            workload INTEGER NOT NULL CHECK (workload > 0),
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE courses')
}
