import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { CacheBadge } from "../components/CacheBadge"
import { Pagination } from "../components/Pagination"
import { Table, type Column } from "../components/Table"
import { usePaginated } from "../hooks/usePaginated"
import { listUsersApi } from "../api/userApi"
import type { User } from "../types/models"

const COLUMNS: Column<User>[] = [
    { header: "#", render: ({ id }) => id },
    { header: "Nome", render: ({ name }) => name },
    { header: "E-mail", render: ({ email }) => email },
    { header: "Foto", render: ({ picture }) => (picture ? "sim" : "—") },
    { header: "Desde", render: ({ created_at }) => new Date(created_at).toLocaleDateString("pt-BR") }
]

/** V2 - Diretório de usuários (lista paginada com o selo do cache) */
function UsersView() {
    const { result, cache, error, isLoading, goToNext, goToPrevious, reload } = usePaginated<User>(listUsersApi, 10)

    const handleReload = () => {
        reload()
    }

    return (
        <section className="card shadow-sm p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <CacheBadge cache={cache} />
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleReload}>Recarregar</button>
            </div>

            <Status isLoading={isLoading} error={error} />

            {!error && <Table rows={result?.data ?? []} columns={COLUMNS} emptyText="Nenhum usuário." />}

            <Pagination result={result} isLoading={isLoading} onPrevious={goToPrevious} onNext={goToNext} />
        </section>
    )
}

mount(
    <Page title="Diretório de usuários" active="users">
        {() => <UsersView />}
    </Page>
)
