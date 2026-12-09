import clientApi from "./_clientApi"
import type { LoginBody, LoginResponse, User, UserCreate } from "../types/models"

/** POST /login: o corpo vai como formulário (URLSearchParams) */
export const loginApi = async ({ email, password }: LoginBody): Promise<LoginResponse> => {
    const body = new URLSearchParams({ email, password })
    const { data } = await clientApi.post<LoginResponse>("/login", body)

    return data
}

/** POST /users: cadastro público (a senha vira hash bcrypt no servidor) */
export const registerApi = async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>("/users", body)

    return data
}
