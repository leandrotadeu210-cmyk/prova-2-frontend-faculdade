import type { Paginated } from "../types/models"

type PaginationProps<T> = {
    result: Paginated<T> | null
    isLoading: boolean
    onPrevious: () => void
    onNext: () => void
}

/** "Anterior" / "Próxima": a Próxima depende do campo next da API */
export function Pagination<T>({ result, isLoading, onPrevious, onNext }: PaginationProps<T>) {
    const page = result?.page ?? 1
    const total = result?.total ?? 0
    const limit = result?.limit ?? 1
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const isFirst = page <= 1
    const isLast = (result?.next ?? null) === null

    return (
        <div className="d-flex justify-content-between align-items-center mt-3">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={isFirst || isLoading} onClick={onPrevious}>
                Anterior
            </button>
            <span className="small text-muted">Página {page} de {totalPages} · {total} registro(s)</span>
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={isLast || isLoading} onClick={onNext}>
                Próxima
            </button>
        </div>
    )
}
