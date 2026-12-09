import { isAxiosError } from "axios"
import clientApi from "./_clientApi"
import type { User } from "../types/models"

/** POST /me/picture: multipart/form-data com o campo "image" */
export const uploadPictureApi = async (file: File): Promise<User> => {
    const body = new FormData()
    body.append("image", file)

    const { data } = await clientApi.post<User>("/me/picture", body)

    return data
}

/**
 * GET /me/picture: a rota exige o cookie e o <img src> não manda cabeçalho,
 * então baixamos como blob. 404 = ainda sem foto (devolve null, não é erro).
 */
export const getPictureApi = async (signal?: AbortSignal): Promise<Blob | null> => {
    try {
        const { data } = await clientApi.get<Blob>("/me/picture", { responseType: "blob", signal })

        return data
    } catch (error) {
        const isNotFound = isAxiosError(error) && error.response?.status === 404

        if (isNotFound) {
            return null
        }

        throw error
    }
}
