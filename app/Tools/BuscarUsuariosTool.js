import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import UserSearchService from '../Services/UserSearchService.js'

export default createTool({
    name: 'buscar_usuarios',
    description:
        'Busca alunos (usuários) da faculdade por nome ou e-mail, tolerando erros de digitação (Elasticsearch). ' +
        'Use quando perguntarem por uma pessoa específica, se alguém está cadastrado ou qual o e-mail de alguém. ' +
        'NÃO use para listar cursos (use listar_cursos) nem para saber quem está matriculado num curso (use alunos_do_curso). ' +
        'Devolve id, nome, e-mail e datas; nunca devolve senha.',
    input: {
        termo: z.string().min(1).describe('Nome ou e-mail (ou parte dele) da pessoa procurada. Ex.: "ana", "silva@exemplo.com".'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantos resultados devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ termo, limite }) => {
        const result = await UserSearchService.search(termo, { page: 1, limit: limite })

        return { total: result.total, usuarios: result.data }
    }
})
