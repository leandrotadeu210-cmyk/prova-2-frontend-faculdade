import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import EnrollmentService from '../Services/EnrollmentService.js'

export default createTool({
    name: 'alunos_do_curso',
    description:
        'Lista os alunos matriculados em um curso (a relação N×N de matrícula), pelo id do curso. ' +
        'Use quando perguntarem quem faz um curso, quantos alunos tem uma turma ou se alguém está matriculado nela. ' +
        'Se só souber o nome do curso, chame listar_cursos antes para descobrir o id. NÃO use para buscar uma pessoa pelo nome (use buscar_usuarios).',
    input: {
        curso_id: z.number().int().positive().describe('Id do curso (veja listar_cursos).')
    },
    handle: async ({ curso_id: courseId }) => {
        const { course, students } = await EnrollmentService.studentsOf(courseId)

        return { curso: course, total: students.length, alunos: students }
    }
})
