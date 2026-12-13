# Modelo de Dados — Clínica

```mermaid
erDiagram
    users {
        int id PK
        string name
        string email
        string password
        string picture
        timestamp createdAt
        timestamp updatedAt
    }

    doctors {
        int id PK
        string name
        string crm
        string picture
        int id_user FK
        timestamp createdAt
        timestamp updatedAt
    }

    specialties {
        int id PK
        string name
        text description
        timestamp createdAt
        timestamp updatedAt
    }

    doctor_specialties {
        int id PK
        int id_doctor FK
        int id_specialty FK
        timestamp createdAt
        timestamp updatedAt
    }

    messages {
        int id PK
        text text
        int id_user FK
        int id_doctor FK
        timestamp createdAt
        timestamp updatedAt
    }

    users ||--o{ doctors : "1×N (um usuário tem um médico)"
    doctors ||--o{ doctor_specialties : "N×N pivot"
    specialties ||--o{ doctor_specialties : "N×N pivot"
    users ||--o{ messages : "envia"
    doctors ||--o{ messages : "sala do chat"
```

## Entidades

| Entidade | Descrição |
|---|---|
| `users` | Usuário do sistema — login, bcrypt, foto (upload) |
| `doctors` | Médico cadastrado por um usuário (relação 1×N com `users`) |
| `specialties` | Especialidade médica — CRUD livre |
| `doctor_specialties` | Pivot da relação N×N entre médico e especialidade |
| `messages` | Mensagens do chat da sala de um médico — gravadas pelo worker |

## Relações

- **1×N:** `users` → `doctors` (um usuário é dono de um médico)
- **N×N:** `doctors` ↔ `specialties` via `doctor_specialties`
- Upload de imagem: campo `picture` em `users` e `doctors`
