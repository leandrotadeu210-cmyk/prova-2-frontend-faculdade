import { useEffect, useState, type ChangeEvent } from "react"
import { isCancel } from "axios"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { Table, type Column } from "../components/Table"
import { useDebounce } from "../hooks/useDebounce"
import { searchUsersApi } from "../api/searchApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Paginated, User } from "../types/models"

const COLUMNS: Column<User>[] = [
    { header: "#", render: ({ id }) => id },
    { header: "Nome", render: ({ name }) => name },
    { header: "E-mail", render: ({ email }) => email }
]

/** V8 - Busca no Elasticsearch, com debounce de 300 ms depois da última tecla */
function SearchView() {
    const [query, setQuery] = useState("")
    const [result, setResult] = useState<Paginated<User> | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const debouncedQuery = useDebounce(query.trim(), 300)

    useEffect(() => {
        if (!debouncedQuery) {
            setResult(null)
            setError("")
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const search = async () => {
            setIsLoading(true)
            setError("")

            try {
                setResult(await searchUsersApi(debouncedQuery, 1, 20, controller.signal))
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Não foi possível buscar."))
            }

            setIsLoading(false)
        }

        search()

        // Nova tecla antes da resposta: cancela a busca anterior
        return () => controller.abort()
    }, [debouncedQuery])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value)
    }

    return (
        <section className="card shadow-sm p-3">
            <input
                className="form-control form-control-lg mb-3"
                type="search"
                placeholder="Buscar usuários por nome ou e-mail (aceita erro de digitação)"
                value={query}
                onChange={handleChange}
                autoFocus
            />

            <Status isLoading={isLoading} error={error} />

            {!debouncedQuery && <p className="text-muted">Digite algo para buscar.</p>}

            {result && !isLoading && (
                <>
                    <p className="small text-muted">{result.total} resultado(s) para "{debouncedQuery}"</p>
                    <Table rows={result.data} columns={COLUMNS} emptyText="Nenhum usuário encontrado." />
                </>
            )}
        </section>
    )
}

mount(
    <Page title="Busca de usuários" active="search">
        {() => <SearchView />}
    </Page>
)
