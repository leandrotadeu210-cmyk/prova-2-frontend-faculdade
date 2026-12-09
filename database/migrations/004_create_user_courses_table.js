// N×N: a pivô da matrícula (um usuário não se matricula duas vezes no mesmo curso)
export async function up(db) {
    await db.query(`
        CREATE TABLE user_courses (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (id_user, id_course)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE user_courses')
}
