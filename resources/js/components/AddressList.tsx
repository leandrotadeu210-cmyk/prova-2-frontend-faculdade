import type { Address } from "../types/models"

type AddressListProps = {
    addresses: Address[]
    onEdit: (address: Address) => void
    onDelete: (id: number) => void
}

/** Lista de endereços: só desenha e avisa o pai (que guarda o estado) */
export function AddressList({ addresses, onEdit, onDelete }: AddressListProps) {
    if (addresses.length === 0) {
        return <p className="text-muted">Nenhum endereço cadastrado.</p>
    }

    return (
        <ul className="list-group">
            {addresses.map((address) => (
                <li key={address.id} className="list-group-item d-flex justify-content-between align-items-start gap-2">
                    <div>
                        <strong>{address.label}</strong>
                        <div className="small text-muted">
                            {`${address.street} · ${address.district} · ${address.city}/${address.state}`}
                        </div>
                    </div>
                    <div className="d-flex gap-1">
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => onEdit(address)}>Editar</button>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => onDelete(address.id)}>Excluir</button>
                    </div>
                </li>
            ))}
        </ul>
    )
}
