import { useEffect, useState } from "react"
import { isCancel } from "axios"
import type { CacheStatus, PageResult, Paginated } from "../types/models"
import { getErrorMessage } from "../utils/getErrorMessage"

export type PageFetcher<T> = (page: number, limit: number, signal?: AbortSignal) => Promise<PageResult<T>>

/**
 * Hook genérico de listagem paginada: serve para qualquer entidade (usuários, cursos...).
 * Guarda a página atual, os três estados e o selo do cache (X-Cache).
 */
export function usePaginated<T>(fetchPage: PageFetcher<T>, limit = 10) {
    const [page, setPage] = useState(1)
    const [result, setResult] = useState<Paginated<T> | null>(null)
    const [cache, setCache] = useState<CacheStatus>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")

            try {
                const { page: body, cache: cacheStatus } = await fetchPage(page, limit, controller.signal)
                setResult(body)
                setCache(cacheStatus)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Erro ao carregar a lista"))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
        // fetchPage é uma função de módulo (estável): não entra nas dependências
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, limit, attempt])

    const goToNext = () => {
        const next = result?.next ?? null

        if (next === null) {
            return
        }

        setPage(next)
    }

    const goToPrevious = () => setPage((current) => Math.max(1, current - 1))

    const reload = () => setAttempt((current) => current + 1)

    return { page, result, cache, error, isLoading, goToNext, goToPrevious, reload }
}
