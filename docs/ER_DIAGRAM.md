# PawHome – Database Schema & ER Diagram

This document provides the Entity-Relationship (ER) diagram, collection schemas, relationships, validation rules, and indexes for **PawHome – Pet Adoption Portal**.

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PET : "lists (shelter)"
    USER ||--o{ APPLICATION : "submits (adopter)"
    USER ||--o{ APPLICATION : "reviews (shelter)"
    USER ||--o{ FAVOURITE : "saves"
    PET ||--o{ APPLICATION : "receives"
    PET ||--o{ FAVOURITE : "bookmarked_in"

    USER {
        ObjectId _id PK
        String name "required, 2-60 chars"
        String email "required, unique, lowercase"
        String password "required, min 6, bcrypt hashed"
        String role "enum: adopter | shelter | admin"
        String phone
        String address
        String shelterName
        String shelterBio
        String refreshToken "JWT refresh token"
        Date createdAt
        Date updatedAt
    }

    PET {
        ObjectId _id PK
        String name "required, max 50 chars"
        String species "enum: dog | cat | bird | rabbit | other"
        String breed "required, max 60 chars"
        Number age "required, 0-30"
        String gender "enum: male | female | unknown"
        String size "enum: small | medium | large | extra-large"
        String vaccinationStatus "required, enum"
        String photoUrl "required"
        String description "required, 10-2000 chars"
        String healthNotes
        String status "enum: available | pending | adopted"
        ObjectId shelter FK "ref User"
        Date createdAt
        Date updatedAt
    }

    APPLICATION {
        ObjectId _id PK
        ObjectId pet FK "ref Pet, required"
        ObjectId adopter FK "ref User, required"
        ObjectId shelter FK "ref User, required"
        String status "enum: pending | approved | rejected"
        String homeType "enum: house | apartment | condo | other"
        Boolean hasYard
        Boolean hasOtherPets
        String otherPetsDetails
        String experienceWithPets
        String reasonForAdoption "required, min 10 chars"
        String contactPhone "required"
        String notesByShelter
        Date decisionDate
        Date createdAt
        Date updatedAt
    }

    FAVOURITE {
        ObjectId _id PK
        ObjectId user FK "ref User, required"
        ObjectId pet FK "ref Pet, required"
        Date createdAt
        Date updatedAt
    }
```

## Relationships Summary
- **User (Shelter) → Pet (1:N):** A shelter user creates and owns multiple pet listings (`Pet.shelter` references `User._id`).
- **User (Adopter) → Application (1:N):** An adopter submits adoption applications (`Application.adopter` references `User._id`).
- **User (Shelter) → Application (1:N):** A shelter receives and reviews applications for its pets (`Application.shelter` references `User._id`).
- **Pet → Application (1:N):** A pet can receive multiple adoption applications (`Application.pet` references `Pet._id`).
- **User ↔ Pet via Favourite (M:N):** An adopter can bookmark many pets and a pet can be favourited by many users, enforced with a unique compound index `{ user: 1, pet: 1 }`.

## Indexes
| Collection | Index Specification | Purpose |
| :--- | :--- | :--- |
| `User` | `{ email: 1 }` (`unique: true`) | Fast login lookup & prevents duplicate accounts |
| `Pet` | `{ species: 1, breed: 1, age: 1 }` | Multi-filter pet search by species, breed, and age |
| `Pet` | `{ shelter: 1, status: 1 }` | Shelter listing management queries |
| `Pet` | `{ status: 1, createdAt: -1 }` | Public browse feed sorted by newest available pets |
| `Pet` | `{ name: "text", breed: "text", description: "text" }` | Full-text search across pet profiles |
| `Application` | `{ adopter: 1, pet: 1 }` | Duplicate pending application checks & adopter history |
| `Application` | `{ shelter: 1, status: 1 }` | Shelter application review filtering |
| `Application` | `{ status: 1, updatedAt: -1 }` | Monthly adoptions aggregation pipeline |
| `Favourite` | `{ user: 1, pet: 1 }` (`unique: true`) | Prevents duplicate favourites per user and pet |
