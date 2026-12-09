import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import type { Address, AddressCreate } from "../types/models"

export const EMPTY_ADDRESS: AddressCreate = { label: "", street: "", district: "", city: "", state: "" }

type AddressFormProps = {
    editing: Address | null
    isSaving: boolean
    onSubmit: (body: AddressCreate) => void
    onCancel: () => void
}

const FIELDS: { name: keyof AddressCreate; label: string }[] = [
    { name: "label", label: "Apelido (Casa, Trabalho...)" },
    { name: "street", label: "Rua e número" },
    { name: "district", label: "Bairro" },
    { name: "city", label: "Cidade" },
    { name: "state", label: "UF" }
]

/** Formulário controlado de endereço: o estado da lista fica no pai (estado levantado) */
export function AddressForm({ editing, isSaving, onSubmit, onCancel }: AddressFormProps) {
    const [form, setForm] = useState<AddressCreate>(EMPTY_ADDRESS)
    const [error, setError] = useState("")

    // Editar = preencher com o endereço escolhido; sem edição = formulário vazio
    useEffect(() => {
        const { label = "", street = "", district = "", city = "", state = "" } = editing ?? {}
        setForm({ label, street, district, city, state })
        setError("")
    }, [editing])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const missing = FIELDS.find(({ name }) => !form[name].trim())

        if (missing) {
            setError(`Preencha o campo "${missing.label}".`)
            return
        }

        if (form.state.trim().length !== 2) {
            setError("A UF tem 2 letras (ex.: SP).")
            return
        }

        setError("")
        onSubmit({ ...form, state: form.state.trim().toUpperCase() })

        if (!editing) {
            setForm(EMPTY_ADDRESS)
        }
    }

    const handleCancel = () => {
        onCancel()
    }

    return (
        <form className="card shadow-sm p-3 d-flex flex-column gap-2" onSubmit={handleSubmit} noValidate>
            <h2 className="h6 mb-1">{editing ? `Editando "${editing.label}"` : "Novo endereço"}</h2>
            {error && <div className="alert alert-warning py-1 my-0">{error}</div>}

            {FIELDS.map(({ name, label }) => (
                <input key={name} className="form-control" name={name} placeholder={label} value={form[name]} onChange={handleChange} maxLength={name === "state" ? 2 : 120} />
            ))}

            <div className="d-flex gap-2">
                <button className="btn btn-primary flex-grow-1" type="submit" disabled={isSaving}>{editing ? "Salvar" : "Adicionar"}</button>
                {editing && <button className="btn btn-outline-secondary" type="button" onClick={handleCancel}>Cancelar</button>}
            </div>
        </form>
    )
}
