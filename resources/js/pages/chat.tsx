import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { isCancel } from "axios"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { useAxios } from "../hooks/useAxios"
import { listMessagesApi } from "../api/enrollmentApi"
import { createChatSocket, type ChatSocket } from "../utils/chatSocket"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Course, Me, Message } from "../types/models"
import type { ChatMessagePayload, OnlineUser, PresencePayload, TypingPayload } from "../types/chat"

/** Uma linha do chat, venha do histórico (REST) ou do websocket */
type ChatEntry = {
    key: string
    userId: number
    name: string
    text: string
    sentAt: number
}

const TYPING_EMIT_MS = 1000
const TYPING_SHOW_MS = 2000

const fromHistory = ({ id, id_user, user, text, sent_at }: Message): ChatEntry => ({
    key: `h-${id}`,
    userId: id_user,
    name: user?.name ?? `Usuário ${id_user}`,
    text,
    sentAt: new Date(sent_at).getTime()
})

const fromSocket = ({ userId, name, text, sentAt }: ChatMessagePayload): ChatEntry => ({
    key: `s-${userId}-${sentAt}`,
    userId,
    name,
    text,
    sentAt
})

type ChatRoomProps = {
    me: Me
    course: Course
}

/** A sala de um curso: histórico, quem está online, mensagens e "digitando…" */
function ChatRoom({ me, course }: ChatRoomProps) {
    const [messages, setMessages] = useState<ChatEntry[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typing, setTyping] = useState<Record<number, string>>({})
    const [text, setText] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isConnected, setIsConnected] = useState(false)
    const socketRef = useRef<ChatSocket | null>(null)
    const bottomRef = useRef<HTMLDivElement>(null)
    const lastTypingRef = useRef(0)
    const typingTimersRef = useRef(new Map<number, number>())
    const roomId = course.id

    // Histórico da sala (REST)
    useEffect(() => {
        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)

            try {
                const history = await listMessagesApi(roomId, 50, controller.signal)
                setMessages(history.map(fromHistory))
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Não foi possível carregar o histórico."))
            }

            setIsLoading(false)
        }

        load()

        return () => controller.abort()
    }, [roomId])

    // Túnel do websocket: abre ao entrar na sala, fecha na limpeza (trocar de sala ou sair da tela)
    useEffect(() => {
        const socket = createChatSocket()
        const timers = typingTimersRef.current
        socketRef.current = socket

        const handleConnect = () => {
            setIsConnected(true)
            setError("")
            socket.emit("chat:join", { roomId })
        }

        const handleDisconnect = () => setIsConnected(false)

        const handleConnectError = (err: Error) => {
            setIsConnected(false)
            setError(`Sem conexão com o chat: ${err.message}`)
        }

        const handlePresence = ({ roomId: room, users }: PresencePayload) => {
            if (room !== roomId) {
                return
            }

            setOnline(users)
        }

        const handleMessage = (payload: ChatMessagePayload) => {
            if (payload.roomId !== roomId) {
                return
            }

            setMessages((current) => [...current, fromSocket(payload)])
            setTyping(({ [payload.userId]: _removed, ...rest }) => rest)
        }

        const handleTyping = ({ roomId: room, userId, name }: TypingPayload) => {
            if (room !== roomId || userId === me.id) {
                return
            }

            setTyping((current) => ({ ...current, [userId]: name }))

            // Some sozinho depois de 2 s sem novo aviso
            window.clearTimeout(timers.get(userId))
            timers.set(userId, window.setTimeout(() => {
                setTyping(({ [userId]: _removed, ...rest }) => rest)
            }, TYPING_SHOW_MS))
        }

        const handleChatError = ({ message }: { message: string }) => setError(message)

        socket.on("connect", handleConnect)
        socket.on("disconnect", handleDisconnect)
        socket.on("connect_error", handleConnectError)
        socket.on("chat:presence", handlePresence)
        socket.on("chat:message", handleMessage)
        socket.on("chat:typing", handleTyping)
        socket.on("chat:error", handleChatError)

        return () => {
            timers.forEach((timer) => window.clearTimeout(timer))
            timers.clear()
            socket.disconnect()
            socketRef.current = null
            setOnline([])
            setTyping({})
        }
    }, [roomId, me.id])

    // Rolagem automática para a última mensagem
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)

        // Avisa "digitando" no máximo uma vez por segundo
        const now = Date.now()

        if (now - lastTypingRef.current < TYPING_EMIT_MS) {
            return
        }

        lastTypingRef.current = now
        socketRef.current?.emit("chat:typing", { roomId })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const message = text.trim()

        if (!message || !socketRef.current) {
            return
        }

        socketRef.current.emit("chat:message", { roomId, text: message.slice(0, 500) })
        setText("")
        lastTypingRef.current = 0
    }

    const typingNames = Object.values(typing)

    return (
        <div className="row g-3">
            <section className="col-lg-8">
                <div className="card shadow-sm">
                    <div className="card-header d-flex justify-content-between">
                        <strong>{course.name}</strong>
                        <span className={`badge ${isConnected ? "bg-success" : "bg-secondary"}`}>{isConnected ? "conectado" : "desconectado"}</span>
                    </div>

                    <div className="card-body chat-messages">
                        <Status isLoading={isLoading} error={error} />
                        {!isLoading && messages.length === 0 && <p className="text-muted">Nenhuma mensagem ainda. Diga oi!</p>}
                        {messages.map(({ key, userId, name, text: body, sentAt }) => (
                            <div key={key} className={`mb-2 ${userId === me.id ? "text-end" : ""}`}>
                                <div className="small text-muted">{`${name} · ${new Date(sentAt).toLocaleTimeString("pt-BR")}`}</div>
                                <span className={`d-inline-block px-3 py-2 rounded ${userId === me.id ? "bg-primary text-white" : "bg-light border"}`}>{body}</span>
                            </div>
                        ))}
                        <div ref={bottomRef} />
                    </div>

                    <div className="px-3 small text-muted" style={{ minHeight: 20 }}>
                        {typingNames.length > 0 && `${typingNames.join(", ")} está digitando…`}
                    </div>

                    <form className="card-footer d-flex gap-2" onSubmit={handleSubmit}>
                        <input className="form-control" placeholder="Escreva uma mensagem" value={text} onChange={handleTextChange} maxLength={500} disabled={!isConnected} />
                        <button className="btn btn-primary" type="submit" disabled={!isConnected || !text.trim()}>Enviar</button>
                    </form>
                </div>
            </section>

            <aside className="col-lg-4">
                <div className="card shadow-sm p-3">
                    <h2 className="h6">Online agora ({online.length})</h2>
                    {online.length === 0 && <p className="small text-muted mb-0">Ninguém por aqui.</p>}
                    <ul className="list-unstyled mb-0">
                        {online.map(({ id, name }) => <li key={id}>🟢 {name}{id === me.id ? " (você)" : ""}</li>)}
                    </ul>
                </div>
            </aside>
        </div>
    )
}

/** V9 - Chat da sala: só aparecem as salas (cursos) em que o usuário está matriculado */
function ChatView({ me }: { me: Me }) {
    const { data: courses, error, isLoading } = useAxios<Course[]>("/me/courses")
    const [roomId, setRoomId] = useState<number | null>(null)

    const handleRoomChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const value = Number(event.target.value)
        setRoomId(value > 0 ? value : null)
    }

    const myCourses = courses ?? []
    const course = myCourses.find(({ id }) => id === roomId) ?? null

    return (
        <>
            <Status isLoading={isLoading} error={error} />

            {!isLoading && myCourses.length === 0 && !error && (
                <div className="alert alert-info">Você não está matriculado em nenhum curso. <a href="/enrollment">Faça sua matrícula</a> para entrar numa sala.</div>
            )}

            {myCourses.length > 0 && (
                <select className="form-select mb-3" value={roomId ?? 0} onChange={handleRoomChange}>
                    <option value={0}>Escolha uma sala...</option>
                    {myCourses.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
            )}

            {course && <ChatRoom key={course.id} me={me} course={course} />}
        </>
    )
}

mount(
    <Page title="Chat da sala" active="chat">
        {(me) => <ChatView me={me} />}
    </Page>
)
