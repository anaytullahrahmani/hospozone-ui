# Hospozone: Hospital Management System

| Part | Technology |
|---|---|
| Frontend | Angular 16 · TypeScript · SCSS · Bootstrap 5 · standalone components · signals |
| Backend (`backend/`) | Node.js · Express · Mongoose · MongoDB Atlas · JWT · bcrypt |

Developed by **Anaytullah Rahmani**.

```
Hospozone
├── Public website        (home, departments, doctors, booking, contact, emergency)
├── Authentication        (patient login · staff/admin login · register)
├── Admin portal          ┐
├── Doctor portal         ├─ one role-based layout: the sidebar is picked from the user's role
├── Receptionist portal   ┘
├── Patient portal
├── Node.js + Express REST API   → backend/README.md
└── MongoDB Atlas
```

---

## Run it

### 1) Backend (first time)
```bash
cd backend
cp .env.example .env          # put your MongoDB Atlas URI + a JWT secret in .env
npm install
npm run seed                  # demo data + login accounts
npm run dev                   # http://localhost:5000
```
Step-by-step Atlas setup, the API reference and the Node.js concepts are in **backend/README.md**.

### 2) Frontend
```bash
npm install
npm start                     # http://localhost:4200  (talks to the API)
```

### Two data modes
| File | `useApi` | Behaviour |
|---|---|---|
| `src/environments/environment.development.ts` (`npm start`) | `true` | all data comes from the Node.js API / MongoDB |
| `src/environments/environment.ts` (`npm run build`) | `false` | offline demo, with data kept in the browser |

When the API is deployed, set `useApi: true` and `apiUrl` in `environment.ts`.

### Demo logins
| Role | Page | Email | Password |
|---|---|---|---|
| Admin | /auth/staff-login | admin@hospozone.in | admin123 |
| Doctor | /auth/staff-login | dr.arjun@hospozone.in | doctor123 |
| Receptionist | /auth/staff-login | reception@hospozone.in | reception123 |
| Patient | /auth/login | aarav.sharma@gmail.com | patient123 |

---

## Where things live

| What | File |
|---|---|
| **App name, tagline, developer name** | `src/app/core/config/app-config.ts` → `APP_CONFIG` (change `name` once and the whole UI follows) |
| Browser tab titles | `src/app/core/config/app-title.strategy.ts` (routes only hold the page name) |
| Developer credit | `src/app/shared/components/app-credit.component.ts` (used by the public footer, portal footer and login pages) |
| Role-based layout / sidebar | `src/app/shared/layout/authenticated-layout.component.ts` + `app-shell.component.*` |
| Menu items & permissions | `src/app/core/services/access-control.ts` (drives both the sidebar and the route guards) |
| Login / session / JWT | `src/app/core/services/auth.service.ts`, `src/app/core/interceptors/auth.interceptor.ts` |
| HTTP calls | `src/app/core/services/api.service.ts` (the only file that talks to the backend) |
| Data services | `src/app/core/services/hospital-data.service.ts` (each one has its API path) |
| Generic CRUD (API or demo) | `src/app/core/services/entity-repository.ts` |

## Request flow
```
Component → Angular service (e.g. PatientService) → ApiService → HTTP (+ JWT from interceptor)
         → Express route → protect / allowRoles → controller → Mongoose model → MongoDB Atlas
```

## Connected workflow
Admin adds a doctor → the doctor appears on the website → a visitor books online (the backend creates the patient and notifies staff) → admin confirms → doctor marks the visit completed → an invoice is created → the prescription and lab test add their charges to that invoice → the patient sees everything in the portal and pays.
