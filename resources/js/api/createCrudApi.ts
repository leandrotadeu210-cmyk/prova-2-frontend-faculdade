import clientApi from "./_clientApi"
import type { PageResult, Paginated } from "../types/models"
import { readCache } from "../utils/readCache"

/**
 * Fábrica genérica: o mesmo código tipado atende qualquer entidade com CRUD.
 * T = o que a API devolve, TCreate = corpo de criação, TUpdate = corpo de edição.
 */
export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page: number, limit: number, signal?: AbortSignal): Promise<PageResult<T>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })

        return { page: response.data, cache: readCache(response.headers["x-cache"]) }
    },

    get: async (id: number): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`)

        return data
    },

    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)

        return data
    },

    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)

        return data
    },

    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
