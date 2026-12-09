import type { ReactNode } from "react"

export type Column<T> = {
    header: string
    render: (row: T) => ReactNode
}

type TableProps<T extends { id: number }> = {
    rows: T[]
    columns: Column<T>[]
    emptyText?: string
}

/** Tabela genérica: as colunas dizem como desenhar cada campo de T */
export function Table<T extends { id: number }>({ rows, columns, emptyText = "Nenhum registro." }: TableProps<T>) {
    if (rows.length === 0) {
        return <p className="text-muted">{emptyText}</p>
    }

    return (
        <div className="table-responsive">
            <table className="table table-striped align-middle bg-white">
                <thead>
                    <tr>
                        {columns.map(({ header }) => <th key={header}>{header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id}>
                            {columns.map(({ header, render }) => <td key={header}>{render(row)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
