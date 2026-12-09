import { useEffect, useState } from "react"
import { isCancel } from "axios"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { courseApi } from "../api/courseApi"
import { enrollApi, listMyCoursesApi, unenrollApi } from "../api/enrollmentApi"
import { toggleCourse } from "../utils/toggleCourse"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Course } from "../types/models"

/** V7 - Minha matrícula (N×N usuário ↔ curso): caixas de seleção, salva a diferença */
function EnrollmentView() {
    const [courses, setCourses] = useState<Course[]>([])
    const [enrolledIds, setEnrolledIds] = useState<number[]>([])
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const controller = new AbortController()

        const load = async () => {
            try {
                // Duas chamadas independentes: em paralelo
                const [{ page }, mine] = await Promise.all([
                    courseApi.list(1, 100, controller.signal),
                    listMyCoursesApi(controller.signal)
                ])
                const ids = mine.map(({ id }) => id)

                setCourses(page.data)
                setEnrolledIds(ids)
                setSelectedIds(ids)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Não foi possível carregar os cursos."))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
    }, [])

    const handleToggle = (courseId: number) => {
        setSuccess("")
        setSelectedIds((current) => toggleCourse(current, courseId))
    }

    const handleSave = async () => {
        setError("")
        setSuccess("")

        const added = selectedIds.filter((id) => !enrolledIds.includes(id))
        const removed = enrolledIds.filter((id) => !selectedIds.includes(id))

        if (added.length === 0 && removed.length === 0) {
            setSuccess("Nada mudou.")
            return
        }

        setIsSaving(true)

        try {
            // Associa os novos (um POST com o array) e desassocia os removidos, tudo junto
            await Promise.all([
                ...(added.length > 0 ? [enrollApi(added)] : []),
                ...removed.map((id) => unenrollApi(id))
            ])

            const mine = await listMyCoursesApi()
            const ids = mine.map(({ id }) => id)
            setEnrolledIds(ids)
            setSelectedIds(ids)
            setSuccess(`Matrícula salva: ${added.length} curso(s) adicionado(s), ${removed.length} removido(s).`)
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar a matrícula."))
        }

        setIsSaving(false)
    }

    return (
        <section className="card shadow-sm p-3">
            <Status isLoading={isLoading || isSaving} error={error} success={success} />

            {!isLoading && courses.length === 0 && <p className="text-muted">Nenhum curso cadastrado ainda.</p>}

            <div className="list-group mb-3">
                {courses.map((course) => (
                    <label key={course.id} className="list-group-item d-flex gap-2 align-items-center">
                        <input
                            type="checkbox"
                            className="form-check-input mt-0"
                            checked={selectedIds.includes(course.id)}
                            onChange={() => handleToggle(course.id)}
                        />
                        <span className="flex-grow-1">{course.name}</span>
                        <span className="small text-muted">{`${course.professor} · ${course.workload} h`}</span>
                    </label>
                ))}
            </div>

            <button type="button" className="btn btn-primary" disabled={isLoading || isSaving} onClick={handleSave}>Salvar matrícula</button>
        </section>
    )
}

mount(
    <Page title="Minha matrícula" active="enrollment">
        {() => <EnrollmentView />}
    </Page>
)
