# Contrato entre o frontend e o backend

Tema: **Faculdade**. Entidades: `User`, `Address` (1×N com User), `Course` (N×N com User pela pivô `user_courses`) e `Message` (chat da sala; a sala é um `Course`).

O frontend chama tudo por **`/api/...`**. O Nginx remove o prefixo `/api` e repassa ao `nodeweb` (que vê `/login`, `/users`...).
Todas as rotas exigem o cookie `auth_token`, **menos** `POST /login` e `POST /users`.
Erros sempre no formato `{ "error": "mensagem" }`. `401` = token ausente, inválido ou expirado.

## Formato paginado

```json
{ "page": 1, "limit": 10, "total": 42, "next": 2, "data": [] }
```
`next` é `null` na última página.

## Modelos (o que a API devolve)

```ts
type User = { id: number; name: string; email: string; picture: string | null; created_at: string; updated_at: string }
type Address = { id: number; id_user: number; label: string; street: string; district: string; city: string; state: string; created_at: string; updated_at: string }
type Course = { id: number; name: string; professor: string; workload: number; created_at: string; updated_at: string }
type Message = { id: number; id_course: number; id_user: number; text: string; sent_at: string; user: { id: number; name: string } }
type Me = User & { addresses: Address[]; courses: Course[] }
```
`password` **nunca** aparece em resposta nenhuma.

## Rotas

| Método e rota (como o front chama) | Corpo | Resposta |
| --- | --- | --- |
| `POST /api/login` | `application/x-www-form-urlencoded`: `email`, `password` | `200 { token: string, expiresIn: number }` (segundos). O **frontend** grava `document.cookie = "auth_token=<token>; path=/; max-age=<expiresIn>; SameSite=Strict"` |
| `POST /api/users` (cadastro público) | JSON `{ name, email, password }` | `201 User` · `409` e-mail já existe · `422` validação |
| `GET /api/users?page=&limit=` | | `200 Paginated<User>` + cabeçalho **`X-Cache: HIT` ou `MISS`** |
| `GET /api/users/:id` | | `200 User` |
| `GET /api/me` | | `200 Me` |
| `PUT /api/me` | JSON `{ name?, email?, password? }` | `200 User` |
| `DELETE /api/me` | | `204` |
| `POST /api/me/picture` | `multipart/form-data`, campo **`image`** (jpg, jpeg, png, gif, webp) | `200 User` · `422` extensão inválida |
| `GET /api/me/picture` | | o arquivo da imagem (o front usa `responseType: "blob"` e `URL.createObjectURL`) · `404` sem foto |
| `GET /api/me/addresses` | | `200 Address[]` |
| `POST /api/me/addresses` | JSON `{ label, street, district, city, state }` | `201 Address` |
| `PUT /api/me/addresses/:id` | JSON parcial do mesmo corpo | `200 Address` |
| `DELETE /api/me/addresses/:id` | | `204` |
| `GET /api/courses?page=&limit=` | | `200 Paginated<Course>` + **`X-Cache`** |
| `GET /api/courses/:id` | | `200 Course` |
| `POST /api/courses` | JSON `{ name, professor, workload }` | `201 Course` |
| `PUT /api/courses/:id` | JSON parcial | `200 Course` |
| `DELETE /api/courses/:id` | | `204` |
| `GET /api/me/courses` | | `200 Course[]` (as matrículas do usuário) |
| `POST /api/me/courses` | JSON `{ course_ids: number[] }`: **associa** os cursos da lista | `200 Course[]` (matrículas atualizadas) |
| `DELETE /api/me/courses/:id` | | `204`: **desassocia** um curso |
| `GET /api/me/courses/:id/messages?limit=` | | `200 Message[]` (mais antigas primeiro). `403` se não for matriculado |
| `GET /api/search/users?q=&page=&limit=` | | `200 Paginated<User>` (Elasticsearch, `multi_match` com `fuzziness`) |

## Websocket (Socket.IO em `/socket.io/`, mesmo domínio)

O navegador conecta com `io({ withCredentials: true })`: o cookie `auth_token` vai no handshake e o servidor tira o usuário dele.
**O cliente nunca manda `userId` nem nome.**

```ts
interface ClientToServerEvents {
  "chat:join": (payload: { roomId: number }) => void
  "chat:message": (payload: { roomId: number; text: string }) => void
  "chat:typing": (payload: { roomId: number }) => void
}

type OnlineUser = { id: number; name: string }

interface ServerToClientEvents {
  "chat:presence": (payload: { roomId: number; users: OnlineUser[] }) => void
  "chat:message": (payload: { roomId: number; userId: number; name: string; text: string; sentAt: number }) => void
  "chat:typing": (payload: { roomId: number; userId: number; name: string }) => void
  "chat:error": (payload: { message: string }) => void
}
```

`roomId` é o `id` de um `Course` em que o usuário está matriculado. Quem não é matriculado recebe `chat:error`.
`connect_error` com `message` "Token ausente" / "Token inválido" acontece quando não há cookie válido.

## Páginas (uma entrada do Vite por página, servidas pelo Nginx)

| URL | Arquivo | View |
| --- | --- | --- |
| `/login` | `resources/login.html` | V1 login e cadastro |
| `/users` | `resources/users.html` | V2 diretório paginado (selo HIT/MISS) |
| `/profile` | `resources/profile.html` | V3 meu perfil |
| `/picture` | `resources/picture.html` | V4 minha foto |
| `/addresses` | `resources/addresses.html` | V5 meus endereços |
| `/courses` | `resources/courses.html` | V6 cursos (CRUD) |
| `/enrollment` | `resources/enrollment.html` | V7 minha matrícula (N×N) |
| `/search` | `resources/search.html` | V8 busca |
| `/chat` | `resources/chat.html` | V9 chat da sala |
| `/` | `resources/index.html` | redireciona para `/users` |

Usuário de teste do seed: `teste@exemplo.com` / `123456`.
