# Modelo de dados

Tema: **Faculdade**. Três entidades de negócio (`users`, `addresses`, `courses`), a pivô da N×N (`user_courses`) e as mensagens do chat (`messages`).

- **1×N**: um usuário tem muitos endereços (`addresses.id_user → users.id`).
- **N×N**: usuário ↔ curso pela pivô `user_courses` (a matrícula). É também a regra do chat: só entra na sala de um curso quem está matriculado nele.
- **Imagem**: `users.picture` guarda o nome do arquivo gravado no volume `storage-volume` (`storage/uploads`).
- `users.password` é sempre hash `bcrypt` e nunca sai da API nem entra no Elasticsearch.

```mermaid
erDiagram
    users ||--o{ addresses : "tem (1×N)"
    users ||--o{ user_courses : "se matricula"
    courses ||--o{ user_courses : "recebe"
    courses ||--o{ messages : "é a sala de"
    users ||--o{ messages : "escreve"

    users {
        int id PK
        varchar name
        varchar email UK
        varchar password "hash bcrypt"
        varchar picture "nome do arquivo da foto (upload)"
        timestamptz created_at
        timestamptz updated_at
    }

    addresses {
        int id PK
        int id_user FK
        varchar label
        varchar street
        varchar district
        varchar city
        char state
        timestamptz created_at
        timestamptz updated_at
    }

    courses {
        int id PK
        varchar name
        varchar professor
        int workload
        timestamptz created_at
        timestamptz updated_at
    }

    user_courses {
        int id PK
        int id_user FK
        int id_course FK
        timestamptz created_at
    }

    messages {
        int id PK
        int id_course FK
        int id_user FK
        text text
        timestamptz sent_at
    }
```

| Tabela | Model | Migration | CRUD |
| --- | --- | --- | --- |
| `users` | `app/Models/UserModel.js` | `001_create_users_table.js` | `POST /users` (cadastro), `GET /users`, `GET /users/:id`, `GET/PUT/DELETE /me` |
| `addresses` | `app/Models/AddressModel.js` | `002_create_addresses_table.js` | `GET/POST /me/addresses`, `PUT/DELETE /me/addresses/:id` |
| `courses` | `app/Models/CourseModel.js` | `003_create_courses_table.js` | `GET/POST /courses`, `GET/PUT/DELETE /courses/:id` |
| `user_courses` (pivô) | `app/Models/UserCourseModel.js` | `004_create_user_courses_table.js` | `GET/POST /me/courses`, `DELETE /me/courses/:id` |
| `messages` | `app/Models/MessageModel.js` | `005_create_messages_table.js` | gravada pelo `SaveMessageJob`; lida em `GET /me/courses/:id/messages` |
