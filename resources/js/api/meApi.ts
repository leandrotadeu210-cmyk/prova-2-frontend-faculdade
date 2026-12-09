import clientApi from "./_clientApi"
import type { Me, User, UserUpdate } from "../types/models"

/** API Contextual: quem é o usuário vem do cookie, nunca de um id na URL */

export const getMeApi = async (signal?: AbortSignal): Promise<Me> => {
    const { data } = await clientApi.get<Me>("/me", { signal })

    return data
}

export const updateMeApi = async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", body)

    return data
}

export const deleteMeApi = async (): Promise<void> => {
    await clientApi.delete("/me")
}
