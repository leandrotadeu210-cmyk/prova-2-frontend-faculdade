import { useState, type ChangeEvent, type FormEvent } from "react"
import { mount } from "../components/mount"
import { Status } from "../components/Status"
import { loginApi, registerApi } from "../api/authApi"
import { saveAuthCookie } from "../utils/authCookie"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { LoginBody, UserCreate } from "../types/models"

const EMPTY_LOGIN: LoginBody = { email: "", password: "" }
const EMPTY_SIGNUP: UserCreate = { name: "", email: "", password: "" }

/** V1 - Login e cadastro */
function LoginView() {
    const [isSignup, setIsSignup] = useState(false)
    const [login, setLogin] = useState<LoginBody>(EMPTY_LOGIN)
    const [signup, setSignup] = useState<UserCreate>(EMPTY_SIGNUP)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleLoginChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setLogin((current) => ({ ...current, [name]: value }))
    }

    const handleSignupChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setSignup((current) => ({ ...current, [name]: value }))
    }

    const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        if (!login.email.trim() || !login.password) {
            setError("Preencha e-mail e senha.")
            return
        }

        setIsLoading(true)

        try {
            const { token, expiresIn } = await loginApi(login)
            saveAuthCookie(token, expiresIn)
            window.location.href = "/users"
            return
        } catch (err) {
            setError(getErrorMessage(err, "E-mail ou senha inválidos."))
        }

        setIsLoading(false)
    }

    const handleSignupSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        const name = signup.name.trim()
        const email = signup.email.trim()

        if (name.length < 3) {
            setError("O nome precisa ter pelo menos 3 letras.")
            return
        }

        if (!email.includes("@")) {
            setError("Digite um e-mail válido.")
            return
        }

        if (signup.password.length < 6) {
            setError("A senha precisa ter pelo menos 6 caracteres.")
            return
        }

        setIsLoading(true)

        try {
            await registerApi({ ...signup, name, email })
            setSuccess(`Conta criada para ${email}. Agora é só entrar.`)
            setLogin({ email, password: "" })
            setSignup(EMPTY_SIGNUP)
            setIsSignup(false)
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível criar a conta."))
        }

        setIsLoading(false)
    }

    const handleShowSignup = () => {
        setError("")
        setSuccess("")
        setIsSignup(true)
    }

    const handleShowLogin = () => {
        setError("")
        setIsSignup(false)
    }

    return (
        <main className="container d-flex justify-content-center align-items-center vh-100">
            <div className="card shadow-sm p-4" style={{ width: "100%", maxWidth: 420 }}>
                <h1 className="h4 text-center mb-3">{isSignup ? "Criar conta" : "Entrar"}</h1>

                <Status error={error} success={success} />

                {!isSignup && (
                    <form onSubmit={handleLoginSubmit} className="d-flex flex-column gap-2" noValidate>
                        <input className="form-control" type="email" name="email" placeholder="E-mail" value={login.email} onChange={handleLoginChange} />
                        <input className="form-control" type="password" name="password" placeholder="Senha" value={login.password} onChange={handleLoginChange} />
                        <button className="btn btn-primary" type="submit" disabled={isLoading}>{isLoading ? "Entrando..." : "Entrar"}</button>
                        <button className="btn btn-link" type="button" onClick={handleShowSignup}>Não tem conta? Criar conta</button>
                    </form>
                )}

                {isSignup && (
                    <form onSubmit={handleSignupSubmit} className="d-flex flex-column gap-2" noValidate>
                        <input className="form-control" name="name" placeholder="Nome completo" value={signup.name} onChange={handleSignupChange} />
                        <input className="form-control" type="email" name="email" placeholder="E-mail" value={signup.email} onChange={handleSignupChange} />
                        <input className="form-control" type="password" name="password" placeholder="Senha (mín. 6)" value={signup.password} onChange={handleSignupChange} />
                        <button className="btn btn-success" type="submit" disabled={isLoading}>{isLoading ? "Criando..." : "Criar conta"}</button>
                        <button className="btn btn-link" type="button" onClick={handleShowLogin}>Já tenho conta</button>
                    </form>
                )}

                <p className="small text-muted text-center mt-3 mb-0">Teste: teste@exemplo.com / 123456</p>
            </div>
        </main>
    )
}

mount(<LoginView />)
