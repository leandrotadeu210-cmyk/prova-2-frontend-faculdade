import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { updateMeApi } from "../api/meApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Me, UserUpdate } from "../types/models"

type ProfileForm = Required<UserUpdate>

/** V3 - Meu perfil (GET /me e PUT /me: o usuário vem do cookie) */
function ProfileView({ me, onSaved }: { me: Me; onSaved: () => void }) {
    const [form, setForm] = useState<ProfileForm>({ name: me.name, email: me.email, password: "" })
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Foco no primeiro campo assim que a tela abre
    useEffect(() => {
        nameRef.current?.focus()
    }, [])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        const name = form.name.trim()
        const email = form.email.trim()

        if (name.length < 3) {
            setError("O nome precisa ter pelo menos 3 letras.")
            nameRef.current?.focus()
            return
        }

        if (!email.includes("@")) {
            setError("Digite um e-mail válido.")
            return
        }

        if (form.password && form.password.length < 6) {
            setError("A nova senha precisa ter pelo menos 6 caracteres.")
            return
        }

        // Só manda a senha se ela foi digitada
        const body: UserUpdate = form.password ? { name, email, password: form.password } : { name, email }

        setIsSaving(true)

        try {
            const user = await updateMeApi(body)
            setForm({ name: user.name, email: user.email, password: "" })
            setSuccess("Perfil atualizado.")
            onSaved()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar o perfil."))
        }

        setIsSaving(false)
    }

    return (
        <div className="row g-4">
            <form className="col-lg-6 card shadow-sm p-4 d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                <Status isLoading={isSaving} error={error} success={success} />

                <label className="form-label mb-0">
                    Nome
                    <input ref={nameRef} className="form-control" name="name" value={form.name} onChange={handleChange} />
                </label>
                <label className="form-label mb-0">
                    E-mail
                    <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} />
                </label>
                <label className="form-label mb-0">
                    Nova senha (opcional)
                    <input className="form-control" type="password" name="password" value={form.password} onChange={handleChange} />
                </label>

                <button className="btn btn-primary" type="submit" disabled={isSaving}>Salvar</button>
            </form>

            <aside className="col-lg-6">
                <div className="card shadow-sm p-4">
                    <h2 className="h6">Resumo</h2>
                    <p className="mb-1"><strong>Endereços:</strong> {me.addresses.length}</p>
                    <p className="mb-1"><strong>Cursos:</strong> {me.courses.map(({ name }) => name).join(", ") || "nenhum"}</p>
                    <p className="mb-0"><strong>Foto:</strong> {me.picture ?? "sem foto"}</p>
                </div>
            </aside>
        </div>
    )
}

mount(
    <Page title="Meu perfil" active="profile">
        {(me, refetchMe) => <ProfileView me={me} onSaved={refetchMe} />}
    </Page>
)
