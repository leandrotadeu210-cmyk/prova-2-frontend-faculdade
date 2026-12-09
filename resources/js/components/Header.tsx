import { redirectToLogin } from "../utils/authCookie"

export type PageKey =
    | "users"
    | "profile"
    | "picture"
    | "addresses"
    | "courses"
    | "enrollment"
    | "search"
    | "chat"

type MenuItem = {
    key: PageKey
    href: string
    label: string
}

const MENU: MenuItem[] = [
    { key: "users", href: "/users", label: "Usuários" },
    { key: "profile", href: "/profile", label: "Meu perfil" },
    { key: "picture", href: "/picture", label: "Minha foto" },
    { key: "addresses", href: "/addresses", label: "Endereços" },
    { key: "courses", href: "/courses", label: "Cursos" },
    { key: "enrollment", href: "/enrollment", label: "Matrícula" },
    { key: "search", href: "/search", label: "Busca" },
    { key: "chat", href: "/chat", label: "Chat" }
]

type HeaderProps = {
    userName: string
    active: PageKey
}

/** Menu comum a todas as páginas, com o botão de sair */
export function Header({ userName, active }: HeaderProps) {
    const handleLogout = () => {
        redirectToLogin()
    }

    return (
        <header className="bg-primary text-white shadow-sm">
            <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
                <a className="h5 m-0 text-white text-decoration-none" href="/users">Faculdade</a>

                <nav className="nav">
                    {MENU.map(({ key, href, label }) => (
                        <a
                            key={key}
                            href={href}
                            className={`nav-link text-white ${key === active ? "fw-bold text-decoration-underline" : ""}`}
                        >
                            {label}
                        </a>
                    ))}
                </nav>

                <div className="d-flex align-items-center gap-2">
                    <span className="small">{userName}</span>
                    <button type="button" className="btn btn-light btn-sm" onClick={handleLogout}>Sair</button>
                </div>
            </div>
        </header>
    )
}
