type StatusProps = {
    isLoading?: boolean
    error?: string
    success?: string
}

/** Os três estados visíveis de toda tela que fala com a API: carregando, erro e sucesso */
export function Status({ isLoading = false, error = "", success = "" }: StatusProps) {
    if (isLoading) {
        return (
            <div className="d-flex align-items-center gap-2 text-muted my-2" role="status">
                <span className="spinner-border spinner-border-sm" />
                <span>Carregando...</span>
            </div>
        )
    }

    if (error) {
        return <div className="alert alert-danger my-2" role="alert">{error}</div>
    }

    if (success) {
        return <div className="alert alert-success my-2" role="status">{success}</div>
    }

    return null
}
