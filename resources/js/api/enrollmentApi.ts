import clientApi from "./_clientApi"
import type { Course, Message } from "../types/models"

/** Relação N×N (usuário ↔ curso) pela API Contextual */

export const listMyCoursesApi = async (signal?: AbortSignal): Promise<Course[]> => {
    const { data } = await clientApi.get<Course[]>("/me/courses", { signal })

    return data
}

/** Associa os cursos da lista (envia o array de ids) */
export const enrollApi = async (courseIds: number[]): Promise<Course[]> => {
    const { data } = await clientApi.post<Course[]>("/me/courses", { course_ids: courseIds })

    return data
}

/** Desassocia um curso */
export const unenrollApi = async (courseId: number): Promise<void> => {
    await clientApi.delete(`/me/courses/${courseId}`)
}

/** Histórico do chat da sala (só para matriculados) */
export const listMessagesApi = async (courseId: number, limit = 50, signal?: AbortSignal): Promise<Message[]> => {
    const { data } = await clientApi.get<Message[]>(`/me/courses/${courseId}/messages`, { params: { limit }, signal })

    return data
}
