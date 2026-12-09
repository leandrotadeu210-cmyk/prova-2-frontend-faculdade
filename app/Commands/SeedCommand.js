import bcrypt from 'bcrypt'
import { createCommand } from '../../utils/command.js'
import initRelations from '../../database/relations.js'
import sequelize from '../../database/connections/sequelize.js'
import UserModel from '../Models/UserModel.js'
import AddressModel from '../Models/AddressModel.js'
import CourseModel from '../Models/CourseModel.js'
import UserCourseModel from '../Models/UserCourseModel.js'
import MessageModel from '../Models/MessageModel.js'
import CacheService from '../Services/CacheService.js'
import { closeRedis } from '../../database/connections/redis.js'
import { TEST_USER, USERS, COURSES, CITIES, MESSAGES, emailOf } from '../../database/seeds/data.js'

/**
 * seed: popula TODAS as entidades, inclusive a N×N (matrículas) e mensagens do chat.
 * Apaga os dados antes (pode rodar de novo). Não indexa no Elasticsearch: para isso existe o reindex,
 * que despacha um SyncElasticJob por usuário (quem indexa é sempre o worker).
 */
export default createCommand({
    name: 'seed',
    description: 'Popula o banco com dados de teste (usuário teste@exemplo.com / 123456)',
    handle: async () => {
        initRelations()

        await sequelize.transaction(async (transaction) => {
            await sequelize.query('TRUNCATE messages, user_courses, addresses, courses, users RESTART IDENTITY CASCADE', { transaction })

            const hash = await bcrypt.hash(TEST_USER.password, 10)
            const people = [
                { name: TEST_USER.name, email: TEST_USER.email },
                ...USERS.map((name) => ({ name, email: emailOf(name) }))
            ]

            // Todos com a mesma senha de teste (123456), sempre com hash bcrypt
            const users = await UserModel.bulkCreate(people.map((person) => ({ ...person, password: hash })), { transaction })
            console.log(`✓ ${users.length} usuários criados`)

            const addresses = users.flatMap((user, index) => {
                const place = CITIES[index % CITIES.length]
                const home = { id_user: user.id, label: 'Casa', street: `Rua das Flores, ${100 + index}`, ...place }

                if (index % 3 !== 0) {
                    return [home]
                }

                return [home, { id_user: user.id, label: 'Trabalho', street: `Avenida Brasil, ${1000 + index}`, ...CITIES[(index + 2) % CITIES.length] }]
            })

            await AddressModel.bulkCreate(addresses, { transaction })
            console.log(`✓ ${addresses.length} endereços criados`)

            const courses = await CourseModel.bulkCreate(COURSES, { transaction })
            console.log(`✓ ${courses.length} cursos criados`)

            // Matrícula determinística: cada usuário em 3 cursos (o de teste em ADS, Dev Web e Banco de Dados)
            const enrollments = users.flatMap((user, index) => {
                const picks = index === 0 ? [0, 5, 4] : [index % courses.length, (index + 3) % courses.length, (index + 5) % courses.length]

                return [...new Set(picks)].map((pick) => ({ id_user: user.id, id_course: courses[pick].id }))
            })

            await UserCourseModel.bulkCreate(enrollments, { transaction })
            console.log(`✓ ${enrollments.length} matrículas criadas (N×N)`)

            // Algumas mensagens nas salas, sempre de quem está matriculado nelas
            const now = Date.now()
            const messages = enrollments
                .filter((_, index) => index % 4 === 0)
                .map((enrollment, index) => ({
                    id_course: enrollment.id_course,
                    id_user: enrollment.id_user,
                    text: MESSAGES[index % MESSAGES.length],
                    sent_at: new Date(now - (60 - index) * 60000)
                }))

            await MessageModel.bulkCreate(messages, { transaction })
            console.log(`✓ ${messages.length} mensagens criadas`)
        })

        // As listagens em cache mostravam os dados antigos: apaga as chaves
        await CacheService.invalidate('users')
        await CacheService.invalidate('courses')
        await closeRedis()

        console.log('Seed concluído. Usuário de teste: teste@exemplo.com / 123456')
        console.log('Agora rode o reindex para popular o Elasticsearch.')
        await sequelize.close()
    }
})
