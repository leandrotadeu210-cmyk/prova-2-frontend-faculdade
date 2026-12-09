// Mensagens do chat da sala (a sala é um curso). Quem grava é o SaveMessageJob.
export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX messages_course_sent_at_index ON messages (id_course, sent_at)')
}

export async function down(db) {
    await db.query('DROP TABLE messages')
}
