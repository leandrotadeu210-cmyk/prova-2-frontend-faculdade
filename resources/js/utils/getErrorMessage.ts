import { isAxiosError } from "axios"
import type { ApiError } from "../types/models"

/** Mensagem legível: o campo "error" da API ou o texto padrão informado */
export const getErrorMessage = (error: unknown, fallback = "Algo deu errado. Tente novamente."): string => {
    if (!isAxiosError<ApiError>(error)) {
        return fallback
    }

    return error.response?.data?.error ?? fallback
}
