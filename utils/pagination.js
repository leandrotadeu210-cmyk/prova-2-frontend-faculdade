const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

/** Lê ?page= e ?limit= com valores padrão e limites seguros */
export const readPagination = (query = {}) => {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT))

    return { page, limit }
}

/** Monta a resposta paginada do curso: page, limit, total, next (ou null) e data */
export const toPaginated = ({ page, limit, total, data }) => ({
    page,
    limit,
    total,
    next: page * limit < total ? page + 1 : null,
    data
})

/** findAndCountAll do Sequelize já no formato paginado */
export const paginateModel = async (Model, { page, limit }, options = {}) => {
    const { rows, count } = await Model.findAndCountAll({
        order: [['id', 'ASC']],
        ...options,
        limit,
        offset: (page - 1) * limit,
        distinct: true
    })

    return toPaginated({ page, limit, total: count, data: rows.map((row) => row.toJSON()) })
}
