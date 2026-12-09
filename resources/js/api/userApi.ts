import clientApi from "./_clientApi"
import type { PageResult, Paginated, User } from "../types/models"
import { readCache } from "../utils/readCache"

/** GET /users?page=&limit=: diretório paginado, com o X-Cache do Redis */
export const listUsersApi = async (page: number, limit: number, signal?: AbortSignal): Promise<PageResult<User>> => {
    const response = await clientApi.get<Paginated<User>>("/users", { params: { page, limit }, signal })

    return { page: response.data, cache: readCache(response.headers["x-cache"]) }
}

export const getUserApi = async (id: number): Promise<User> => {
    const { data } = await clientApi.get<User>(`/users/${id}`)

    return data
}
