import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import CourseService from '../Services/CourseService.js'

export default createTool({
    name: 'listar_cursos',
    description:
        'Lista os cursos da faculdade (id, nome, professor e carga horária), opcionalmente filtrando por trecho do nome. ' +
        'Use quando perguntarem quais cursos existem, quem é o professor de um curso, a carga horária, ou quando precisar do id de um curso ' +
        'para usar em alunos_do_curso ou ultimas_mensagens_da_sala. NÃO use para procurar pessoas (use buscar_usuarios).',
    input: {
        nome: z.string().optional().describe('Trecho do nome do curso, sem diferenciar maiúsculas. Se omitido, traz todos.'),
        limite: z.number().int().min(1).max(100).default(50).describe('Quantos cursos devolver (1 a 100). Padrão: 50.')
    },
    handle: async ({ nome, limite }) => ({ cursos: await CourseService.listByName({ name: nome, limit: limite }) })
})
