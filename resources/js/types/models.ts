/**
 * Models: um tipo por entidade, com o que a API REALMENTE devolve.
 * Campo que pode faltar no banco é "T | null"; relação carregada é array tipado.
 * Os corpos de criação e edição são DERIVADOS daqui (Omit, Pick, Partial), nunca reescritos à mão.
 */

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at: string
    updated_at: string
}

export type Address = {
    id: number
    id_user: number
    label: string
    street: string
    district: string
    city: string
    state: string
    created_at: string
    updated_at: string
}

export type Course = {
    id: number
    name: string
    professor: string
    workload: number
    created_at: string
    updated_at: string
}

export type Message = {
    id: number
    id_course: number
    id_user: number
    text: string
    sent_at: string
    user: Pick<User, "id" | "name">
}

/** GET /me: o próprio usuário com as relações carregadas (1×N e N×N) */
export type Me = User & {
    addresses: Address[]
    courses: Course[]
}

// ── Tipos derivados (corpos de criação e edição) ─────────────

/** Colunas que o banco preenche sozinho: nunca vão no corpo */
type Generated = "id" | "created_at" | "updated_at"

export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Partial<UserCreate>

/** O dono (id_user) vem do token, nunca do corpo */
export type AddressCreate = Omit<Address, Generated | "id_user">
export type AddressUpdate = Partial<AddressCreate>

export type CourseCreate = Omit<Course, Generated>
export type CourseUpdate = Partial<CourseCreate>

export type LoginBody = Pick<UserCreate, "email" | "password">

export type LoginResponse = {
    token: string
    expiresIn: number
}

// ── Generics de resposta ─────────────────────────────────────

/** Formato paginado do backend: T é o tipo do item da lista */
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

/** Valor do cabeçalho X-Cache (null quando a rota não usa cache) */
export type CacheStatus = "HIT" | "MISS" | null

/** Uma página da listagem + de onde ela veio (Redis ou Postgres) */
export type PageResult<T> = {
    page: Paginated<T>
    cache: CacheStatus
}

/** Corpo de erro padrão da API */
export type ApiError = {
    error?: string
}
