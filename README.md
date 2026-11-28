# PawHome - Pet Adoption Portal 🐾

> **MERN Stack Capstone Project #15**  
> Shelters list pets for adoption and users apply to adopt them.

[![Stack](https://img.shields.io/badge/Stack-MERN-orange.svg)]()
[![Backend](https://img.shields.io/badge/Backend-Express%20%7C%20Node.js-green.svg)]()
[![Database](https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose-emerald.svg)]()
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Context%20API%20%7C%20Fetch%20API-blue.svg)]()
[![Auth](https://img.shields.io/badge/Auth-JWT%20(Access%20%2B%20Refresh)%20%7C%20RBAC-purple.svg)]()

---

## 📌 Project Overview

**PawHome** is a full-stack MERN pet adoption web platform connecting rescue shelters, fosters, and adopters.
- **Shelters** can publish, update, and manage pet listings, track adoption requests, and view monthly adoption analytics with species distributions.
- **Adopters** can search and filter available pets by species, breed, age, size, and vaccination status, bookmark pets to their favourites list, and submit digital adoption applications.
- **Adoption Workflow:** Applications transition through verified status stages (`pending` → `approved` or `rejected`). When an application is approved, the pet's listing automatically updates to `adopted`!
- **Admins** can oversee platform activity, manage user roles, and view system-wide adoption performance.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18.x or v20.x+)
- **MongoDB** (Local instance running at `mongodb://127.0.0.1:27017/pawhome` or MongoDB Atlas URI)

### 2. Installation
From the root project directory:
```bash
# Install dependencies for both backend and frontend
npm run install:all
```
*(Or install manually in each folder: `cd backend && npm install`, then `cd ../frontend && npm install`)*

### 3. Configure Environment Variables
Create `backend/.env` from `backend/.env.example` (`.env` is gitignored and never committed to Git):

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/pawhome` |
| `JWT_ACCESS_SECRET` | Secret key for signing JWT access tokens | `<strong-random-secret>` |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_SECRET` | Secret key for signing JWT refresh tokens | `<strong-random-secret>` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://localhost:5173` |

### 4. Seed Demo Data
Populate the database with realistic animals, shelters, adopters, applications, and monthly adoption analytics:
```bash
npm run seed
```
*(Runs `node backend/utils/seedData.js`)*

#### 🔑 Pre-Configured Demo Accounts:
| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Adopter** | `adopter@pawhome.com` | `password123` | Search pets, apply for adoption, manage favourites |
| **Shelter** | `shelter@pawhome.com` | `password123` | Pet CRUD, review applications, view analytics |
| **Admin** | `admin@pawhome.com` | `password123` | Manage all users, update roles, platform analytics |

> 💡 *Tip: The Login page includes 1-click demo login buttons for instant access during evaluation!*

### 5. Running the Application
In separate terminal tabs:
```bash
# Terminal 1 - Backend API Server (Port 5000)
npm run dev:backend

# Terminal 2 - React Frontend (Port 5173)
npm run dev:frontend
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 📋 Capstone Requirements Checklist

| Requirement | Implementation Details | Status |
| :--- | :--- | :---: |
| **MVC Folder Structure** | `backend/models`, `controllers`, `routes`, `middleware`, `config` | ✅ |
| **Environment Variables** | Handled via `.env`, template in `.env.example`, `.env` ignored in Git | ✅ |
| **Bcrypt & JWT Access + Refresh Tokens** | Passwords hashed with bcrypt (salt rounds 10). Short-lived access token (15m) + long-lived refresh token (7d) with `/api/auth/refresh` endpoint and client auto-refresh interceptor | ✅ |
| **Protected & RBAC Routes** | `protect` middleware + `authorizeRoles('shelter', 'admin')` | ✅ |
| **Mongoose Schemas & Relationships** | `User`, `Pet`, `Application`, `Favourite` with schema validation and `ref` relationships | ✅ |
| **Aggregation Pipelines** | 1. **Adoptions per Month** (`$match` approved + `$group` year/month)<br>2. **Pets by Species** (`$group` species count) | ✅ |
| **Database Indexing** | Compound index `{ species: 1, breed: 1, age: 1 }`, `{ shelter: 1, status: 1 }`, unique compound index `{ user: 1, pet: 1 }` on `Favourite` | ✅ |
| **Centralised Error Handling** | `errorHandler` catches Mongoose Validation, Duplicate Key (11000), CastError, and JWT expiration with proper HTTP status codes | ✅ |
| **Postman Collection** | Submitted `PawHome.postman_collection.json` with all endpoints and auto-saving token scripts | ✅ |
| **React Frontend with Context API & Fetch API** | Modern React with `react-router-dom`, `AuthContext`, controlled forms, protected pages, and standard browser `Fetch API` | ✅ |

---

## 🗄️ Database Architecture, Schemas & ER Diagram

> Full ER diagram & index reference: [`docs/ER_DIAGRAM.md`](docs/ER_DIAGRAM.md)

```mermaid
erDiagram
    USER ||--o{ PET : "lists (shelter)"
    USER ||--o{ APPLICATION : "submits (adopter)"
    USER ||--o{ APPLICATION : "reviews (shelter)"
    USER ||--o{ FAVOURITE : "saves"
    PET ||--o{ APPLICATION : "receives"
    PET ||--o{ FAVOURITE : "bookmarked_in"
```

### 1. `User` Collection
- `name` (String, required, min: 2, max: 60)
- `email` (String, required, unique, lowercase)
- `password` (String, required, min: 6, hashed with bcrypt)
- `role` (Enum: `adopter`, `shelter`, `admin`)
- `phone`, `address`
- `shelterName`, `shelterBio` (for shelter role)
- `refreshToken` (JWT refresh token)

### 2. `Pet` Collection
- `name` (String, required)
- `species` (Enum: `dog`, `cat`, `bird`, `rabbit`, `other`)
- `breed` (String, required)
- `age` (Number, min: 0)
- `gender` (Enum: `male`, `female`, `unknown`)
- `size` (Enum: `small`, `medium`, `large`, `extra-large`)
- `vaccinationStatus` (Enum: `fully vaccinated`, `partially vaccinated`, `not vaccinated`, `unknown`)
- `photoUrl` (String, required)
- `description` (String, required, min: 10)
- `healthNotes` (String)
- `status` (Enum: `available`, `pending`, `adopted`)
- `shelter` (Ref: `User`, required)
- **Indexes:** `{ species: 1, breed: 1, age: 1 }`, `{ shelter: 1, status: 1 }`, `{ status: 1, createdAt: -1 }`, text index on `{ name, breed, description }`.

### 3. `Application` Collection
- `pet` (Ref: `Pet`, required)
- `adopter` (Ref: `User`, required)
- `shelter` (Ref: `User`, required)
- `status` (Enum: `pending`, `approved`, `rejected`)
- `homeType` (Enum: `house`, `apartment`, `condo`, `other`)
- `hasYard`, `hasOtherPets`, `otherPetsDetails`, `experienceWithPets`
- `reasonForAdoption` (String, required, min: 10)
- `contactPhone` (String, required)
- `notesByShelter` (String)
- `decisionDate` (Date)
- **Indexes:** `{ adopter: 1, pet: 1 }`, `{ shelter: 1, status: 1 }`, `{ status: 1, updatedAt: -1 }`.

### 4. `Favourite` Collection
- `user` (Ref: `User`, required)
- `pet` (Ref: `Pet`, required)
- **Index:** Unique compound index `{ user: 1, pet: 1 }`.

---

## 📊 Aggregation Pipelines Used

### 1. Adoptions Per Month (Shelter Dashboard)
```javascript
Application.aggregate([
  {
    $match: {
      shelter: shelterId,
      status: 'approved'
    }
  },
  {
    $project: {
      year: { $year: { $ifNull: ['$decisionDate', '$updatedAt'] } },
      month: { $month: { $ifNull: ['$decisionDate', '$updatedAt'] } }
    }
  },
  {
    $group: {
      _id: { year: '$year', month: '$month' },
      count: { $sum: 1 }
    }
  },
  { $sort: { '_id.year': 1, '_id.month': 1 } }
]);
```

### 2. Pets By Species (Shelter Dashboard)
```javascript
Pet.aggregate([
  { $match: { shelter: shelterId } },
  { $group: { _id: '$species', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```

---

## 🌐 REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new adopter or shelter
- `POST /api/auth/login` - Authenticate and receive access + refresh tokens
- `POST /api/auth/refresh` - Refresh access token using refresh token
- `POST /api/auth/logout` - Clear refresh token session (Protected)
- `GET /api/auth/me` - Get profile of authenticated user (Protected)
- `PUT /api/auth/profile` - Update profile contact details (Protected)

### Pets (`/api/pets`)
- `GET /api/pets` - List pets with search & multi-filter (Public)
- `GET /api/pets/:id` - Get pet details by ID (Public / Optional Auth)
- `GET /api/pets/meta/breeds` - Get distinct breeds list (Public)
- `GET /api/pets/shelter/mine` - Get shelter's own listings with applicant counts (Shelter)
- `POST /api/pets` - Create pet listing (Shelter/Admin)
- `PUT /api/pets/:id` - Update pet listing (Shelter owner/Admin)
- `DELETE /api/pets/:id` - Delete pet listing (Shelter owner/Admin)

### Adoption Applications (`/api/applications`)
- `POST /api/applications` - Submit adoption application (Adopter)
- `GET /api/applications/my-applications` - Get submitted applications (Adopter)
- `GET /api/applications/shelter-applications` - Get received applications (Shelter)
- `GET /api/applications/:id` - View application details (Applicant/Shelter/Admin)
- `PUT /api/applications/:id/status` - Approve or reject application (Shelter/Admin)

### Favourites (`/api/favourites`)
- `GET /api/favourites` - Get user's saved pets (Adopter)
- `POST /api/favourites/:petId` - Add pet to favourites (Adopter)
- `DELETE /api/favourites/:petId` - Remove pet from favourites (Adopter)
- `GET /api/favourites/check/:petId` - Check if pet is in favourites (Adopter)

### Shelter Dashboard (`/api/shelter`)
- `GET /api/shelter/dashboard/stats` - Monthly adoptions & species aggregation stats (Shelter)

### Admin Management (`/api/admin`)
- `GET /api/admin/users` - Paginated user list with role filter (Admin)
- `PUT /api/admin/users/:id/role` - Update user role (Admin)
- `DELETE /api/admin/users/:id` - Delete user and associated records (Admin)
- `GET /api/admin/stats` - Platform-wide KPI and aggregation metrics (Admin)

---

## 📮 Postman Collection
The root directory contains **`PawHome.postman_collection.json`**:
1. Open Postman.
2. Click **Import** → select `PawHome.postman_collection.json`.
3. Select any request (e.g. `Login (Adopter)` or `Login (Shelter)`); the test scripts automatically populate `{{accessToken}}` and `{{refreshToken}}` for subsequent requests.

---

## 🧪 Testing and Verification

To verify full installation, API integration tests, and production frontend build:
```bash
# 1. Run backend API integration tests (requires MongoDB running locally)
cd backend
npm test

# 2. Build React frontend for production
cd ../frontend
npm run build
```
Both the backend and frontend are cleanly separated and fulfill every mandatory capstone requirement and deliverable.
