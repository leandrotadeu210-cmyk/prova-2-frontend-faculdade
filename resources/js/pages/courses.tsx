import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { CacheBadge } from "../components/CacheBadge"
import { Pagination } from "../components/Pagination"
import { Table, type Column } from "../components/Table"
import { usePaginated } from "../hooks/usePaginated"
import { courseApi } from "../api/courseApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Course, CourseCreate } from "../types/models"

type CourseForm = { name: string; professor: string; workload: string }

const EMPTY_FORM: CourseForm = { name: "", professor: "", workload: "" }

/** V6 - Cursos: CRUD completo, reaproveitando o hook genérico, a tabela e a paginação */
function CoursesView() {
    const { result, cache, error: listError, isLoading, goToNext, goToPrevious, reload } = usePaginated<Course>(courseApi.list, 8)
    const [form, setForm] = useState<CourseForm>(EMPTY_FORM)
    const [editing, setEditing] = useState<Course | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const { name = "", professor = "", workload } = editing ?? {}
        setForm({ name, professor, workload: workload ? String(workload) : "" })
    }, [editing])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        const body: CourseCreate = { name: form.name.trim(), professor: form.professor.trim(), workload: Number(form.workload) }

        if (body.name.length < 3 || body.professor.length < 3) {
            setError("Nome do curso e do professor precisam ter pelo menos 3 letras.")
            return
        }

        if (!Number.isInteger(body.workload) || body.workload <= 0) {
            setError("A carga horária é um número inteiro maior que zero.")
            return
        }

        setIsSaving(true)

        try {
            const saved = editing ? await courseApi.update(editing.id, body) : await courseApi.create(body)
            setSuccess(`Curso "${saved.name}" ${editing ? "atualizado" : "criado"}.`)
            setEditing(null)
            setForm(EMPTY_FORM)
            reload()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar o curso."))
        }

        setIsSaving(false)
    }

    const handleEdit = (course: Course) => {
        setSuccess("")
        setEditing(course)
    }

    const handleCancel = () => {
        setEditing(null)
    }

    const handleDelete = async (course: Course) => {
        setError("")
        setSuccess("")

        try {
            await courseApi.remove(course.id)
            setSuccess(`Curso "${course.name}" excluído.`)
            reload()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir o curso."))
        }
    }

    const columns: Column<Course>[] = [
        { header: "#", render: ({ id }) => id },
        { header: "Curso", render: ({ name }) => name },
        { header: "Professor", render: ({ professor }) => professor },
        { header: "Carga (h)", render: ({ workload }) => workload },
        {
            header: "Ações",
            render: (course) => (
                <div className="d-flex gap-1">
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => handleEdit(course)}>Editar</button>
                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(course)}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <div className="row g-4">
            <form className="col-lg-4 card shadow-sm p-3 d-flex flex-column gap-2 align-self-start" onSubmit={handleSubmit} noValidate>
                <h2 className="h6 mb-1">{editing ? `Editando "${editing.name}"` : "Novo curso"}</h2>
                <Status isLoading={isSaving} error={error} success={success} />
                <input className="form-control" name="name" placeholder="Nome do curso" value={form.name} onChange={handleChange} />
                <input className="form-control" name="professor" placeholder="Professor" value={form.professor} onChange={handleChange} />
                <input className="form-control" name="workload" type="number" min={1} placeholder="Carga horária" value={form.workload} onChange={handleChange} />
                <div className="d-flex gap-2">
                    <button className="btn btn-primary flex-grow-1" type="submit" disabled={isSaving}>{editing ? "Salvar" : "Criar"}</button>
                    {editing && <button className="btn btn-outline-secondary" type="button" onClick={handleCancel}>Cancelar</button>}
                </div>
            </form>

            <section className="col-lg-8">
                <div className="card shadow-sm p-3">
                    <div className="mb-2"><CacheBadge cache={cache} /></div>
                    <Status isLoading={isLoading} error={listError} />
                    {!listError && <Table rows={result?.data ?? []} columns={columns} emptyText="Nenhum curso." />}
                    <Pagination result={result} isLoading={isLoading} onPrevious={goToPrevious} onNext={goToNext} />
                </div>
            </section>
        </div>
    )
}

mount(
    <Page title="Cursos" active="courses">
        {() => <CoursesView />}
    </Page>
)
