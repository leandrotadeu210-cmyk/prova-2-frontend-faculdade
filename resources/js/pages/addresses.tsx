import { useEffect, useState } from "react"
import { isCancel } from "axios"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { AddressForm } from "../components/AddressForm"
import { AddressList } from "../components/AddressList"
import { createAddressApi, deleteAddressApi, listAddressesApi, updateAddressApi } from "../api/addressApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Address, AddressCreate } from "../types/models"

/** V5 - Meus endereços (1×N): o estado fica aqui e desce para o formulário e a lista */
function AddressesView() {
    const [addresses, setAddresses] = useState<Address[]>([])
    const [editing, setEditing] = useState<Address | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const controller = new AbortController()

        const load = async () => {
            try {
                setAddresses(await listAddressesApi(controller.signal))
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Não foi possível carregar os endereços."))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
    }, [])

    const saveNew = async (body: AddressCreate) => {
        const created = await createAddressApi(body)
        setAddresses((current) => [...current, created])
        setSuccess(`Endereço "${created.label}" adicionado.`)
    }

    const saveEdit = async (target: Address, body: AddressCreate) => {
        const updated = await updateAddressApi(target.id, body)
        setAddresses((current) => current.map((address) => (address.id === updated.id ? updated : address)))
        setEditing(null)
        setSuccess(`Endereço "${updated.label}" atualizado.`)
    }

    const handleSubmit = async (body: AddressCreate) => {
        setError("")
        setSuccess("")
        setIsSaving(true)

        try {
            await (editing ? saveEdit(editing, body) : saveNew(body))
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar o endereço."))
        }

        setIsSaving(false)
    }

    const handleEdit = (address: Address) => {
        setSuccess("")
        setEditing(address)
    }

    const handleCancel = () => {
        setEditing(null)
    }

    const handleDelete = async (id: number) => {
        setError("")
        setSuccess("")

        try {
            await deleteAddressApi(id)
            setAddresses((current) => current.filter((address) => address.id !== id))
            setEditing((current) => (current?.id === id ? null : current))
            setSuccess("Endereço excluído.")
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir o endereço."))
        }
    }

    return (
        <div className="row g-4">
            <div className="col-lg-5">
                <AddressForm editing={editing} isSaving={isSaving} onSubmit={handleSubmit} onCancel={handleCancel} />
            </div>
            <div className="col-lg-7">
                <Status isLoading={isLoading || isSaving} error={error} success={success} />
                {!isLoading && <AddressList addresses={addresses} onEdit={handleEdit} onDelete={handleDelete} />}
            </div>
        </div>
    )
}

mount(
    <Page title="Meus endereços" active="addresses">
        {() => <AddressesView />}
    </Page>
)
