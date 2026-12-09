import type { ReactNode } from "react"
import { Header, type PageKey } from "./Header"
import { useAuth } from "../hooks/useAuth"
import type { Me } from "../types/models"

type PageProps = {
    title: string
    active: PageKey
    children: (me: Me, refetchMe: () => void) => ReactNode
}

/** Moldura de toda view protegida: confere o login, mostra o menu e só então a tela */
export function Page({ title, active, children }: PageProps) {
    const { me, isLoading, refetch } = useAuth()

    if (isLoading || !me) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-primary" role="status" aria-label="Carregando" />
            </div>
        )
    }

    return (
        <>
            <Header userName={me.name} active={active} />
            <main className="container py-4">
                <h1 className="h3 mb-4">{title}</h1>
                {children(me, refetch)}
            </main>
        </>
    )
}
