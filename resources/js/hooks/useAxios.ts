import { useEffect, useState } from "react"
import { isCancel } from "axios"
import clientApi from "../api/_clientApi"
import { getErrorMessage } from "../utils/getErrorMessage"

export type UseAxiosResult<T> = {
    data: T | null
    error: string
    isLoading: boolean
    refetch: () => void
}

/**
 * GET genérico com os três estados (carregando, erro, sucesso).
 * url === null: o hook fica parado. A limpeza do efeito cancela a requisição
 * anterior (AbortController), então não existe resposta velha sobrescrevendo a nova.
 */
export function useAxios<T>(url: string | null): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(url !== null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        if (url === null) {
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")

            try {
                const { data: body } = await clientApi.get<T>(url, { signal: controller.signal })
                setData(body)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Erro ao carregar os dados"))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
    }, [url, attempt])

    const refetch = () => setAttempt((current) => current + 1)

    return { data, error, isLoading, refetch }
}
