import clientApi from "./_clientApi"
import type { Paginated, User } from "../types/models"

/** GET /search/users?q=: busca no Elasticsearch (tolera erro de digitação) */
export const searchUsersApi = async (q: string, page = 1, limit = 10, signal?: AbortSignal): Promise<Paginated<User>> => {
    const { data } = await clientApi.get<Paginated<User>>("/search/users", { params: { q, page, limit }, signal })

    return data
}
