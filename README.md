# DAM — Digital Asset Management System

A full-stack Digital Asset Management (DAM) application that lets users upload, organize, preview, filter, and download digital assets (images, PDFs, videos). Built with Node.js/Express on the backend and React on the frontend.

---

## Tech Stack

| Layer      | Technology                                                              |
|------------|-------------------------------------------------------------------------|
| Backend    | Node.js 18+, Express 4, TypeScript 5, MongoDB (Mongoose 8), Multer, JWT |
| Frontend   | React 18, Vite 5, TypeScript 5, Tailwind CSS v3, Axios, React Router v6 |
| Testing    | Jest + Supertest (backend), Vitest + Testing Library (frontend)          |
| Pre-commit | Husky 9, lint-staged                                                    |

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **MongoDB** running locally on `mongodb://localhost:27017` (or provide a `MONGO_URI` env var)

---

## Setup

### 1. Clone / enter directory

```bash
cd dam-task
```

### 2. Install root dependencies (Husky)

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd backend && npm install && cd ..
```

### 4. Install frontend dependencies

```bash
cd frontend && npm install && cd ..
```

### 5. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

---

## Running Dev Servers

Start backend (port 4000) and frontend (port 5173) in separate terminals:

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

Or use the root convenience scripts:

```bash
npm run dev:backend
npm run dev:frontend
```

The frontend dev server proxies `/api` and `/uploads` requests to `http://localhost:4000`.

---

## Running Tests

### Backend tests (Jest + Supertest + MongoDB in-memory)

```bash
cd backend && npm test
# or from root:
npm run test:backend
```

### Frontend tests (Vitest + Testing Library)

```bash
cd frontend && npm test
# or from root:
npm run test:frontend
```

### All tests

```bash
npm test
```

---

## TypeScript Checks

```bash
npm run typecheck          # both
npm run typecheck:backend  # backend only
npm run typecheck:frontend # frontend only
```

---

## Build

```bash
npm run build          # both
npm run build:backend  # produces backend/dist/
npm run build:frontend # produces frontend/dist/
```

---

## Pre-commit Hooks

Husky runs the following checks before every `git commit`:

1. **TypeScript check** — backend (`tsc --noEmit`)
2. **TypeScript check** — frontend (`tsc --noEmit`)
3. **Backend tests** — `jest --forceExit --runInBand`
4. **Frontend tests** — `vitest run`
5. **Backend build** — `tsc`
6. **Frontend build** — `tsc && vite build`

If any step fails the commit is aborted with a descriptive message.

---

## API Reference

All asset endpoints require an `Authorization: Bearer <token>` header.

| Method | Endpoint                    | Auth | Description                              |
|--------|-----------------------------|------|------------------------------------------|
| POST   | `/api/auth/register`        | No   | Register a new user, returns JWT token   |
| POST   | `/api/auth/login`           | No   | Login, returns JWT token                 |
| POST   | `/api/assets/upload`        | Yes  | Upload a file (multipart/form-data)      |
| GET    | `/api/assets`               | Yes  | List assets (supports filters via query) |
| GET    | `/api/assets/:id`           | Yes  | Get a single asset's metadata            |
| GET    | `/api/assets/:id/preview`   | Yes  | Stream asset inline for preview          |
| GET    | `/api/assets/:id/download`  | Yes  | Download asset as attachment             |
| DELETE | `/api/assets/:id`           | Yes  | Delete asset (removes file from disk)    |
| GET    | `/health`                   | No   | Health check                             |

### Query parameters for `GET /api/assets`

| Parameter  | Type   | Description                              |
|------------|--------|------------------------------------------|
| `type`     | string | Filter by type: `image`, `video`, `pdf`  |
| `tag`      | string | Filter by a single tag                   |
| `q`        | string | Search by original filename (regex)      |
| `fromDate` | string | ISO date — upload date lower bound       |
| `toDate`   | string | ISO date — upload date upper bound       |

### Upload form fields

| Field  | Type   | Required | Description                                |
|--------|--------|----------|--------------------------------------------|
| `file` | File   | Yes      | The asset file (max 100MB)                 |
| `tags` | string | No       | Comma-separated tags, e.g. `logo,brand`    |

---

## Environment Variables

Create `backend/.env` (see `backend/.env.example`):

| Variable     | Default                           | Description                             |
|--------------|-----------------------------------|-----------------------------------------|
| `PORT`       | `4000`                            | HTTP port the server listens on         |
| `MONGO_URI`  | `mongodb://localhost:27017/dam`   | MongoDB connection string               |
| `JWT_SECRET` | `secret`                          | JWT signing secret (change in prod!)    |
| `CLIENT_URL` | `http://localhost:5173`           | Allowed CORS origin                     |

---

## Docker

Build and run the full stack (MongoDB + backend + frontend) with a single command:

```bash
cp backend/.env.example backend/.env   # set JWT_SECRET at minimum
docker compose up --build
```

| Service   | Port | Notes                              |
|-----------|------|------------------------------------|
| frontend  | 80   | nginx serving the React SPA        |
| backend   | 4000 | Express API                        |
| mongo     | —    | internal only, not exposed to host |

Uploaded files are stored in a Docker named volume (`uploads_data`) so they survive container restarts. For production, replace the volume with S3 — see the section below.

To stop and remove containers (data volumes are preserved):

```bash
docker compose down
```

---

## File Storage: Local vs S3

### Current setup (local disk — dev only)

Files land in `backend/uploads/` (or the `uploads_data` Docker volume). This works for development but has two hard limitations:

- Files are lost if the container or machine is replaced.
- Does not scale horizontally — multiple backend instances cannot share a local filesystem.

### Production: AWS S3 (or compatible — GCS, R2, MinIO)

#### 1. Install the S3 Multer adapter

```bash
cd backend
npm install @aws-sdk/client-s3 multer-s3
npm install -D @types/multer-s3
```

#### 2. Replace `upload.middleware.ts`

```ts
import multer from 'multer';
import multerS3 from 'multer-s3';
import { S3Client } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const s3 = new S3Client({ region: process.env.AWS_REGION! });

const storage = multerS3({
  s3,
  bucket: process.env.S3_BUCKET_NAME!,
  contentType: multerS3.AUTO_CONTENT_TYPE,
  key: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `assets/${uuidv4()}${ext}`);
  },
});

export const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE } });
```

#### 3. Update `asset.service.ts`

`multer-s3` sets `file.location` (the public/pre-signed S3 URL) instead of `file.path`. Change `createAsset`:

```ts
// was: pathOrUrl: file.path
pathOrUrl: (file as Express.MulterS3.File).location,
```

#### 4. Update preview and download endpoints

With S3, streaming through the backend is wasteful. Generate a short-lived pre-signed URL and redirect instead:

```ts
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({ region: process.env.AWS_REGION! });

export async function previewAsset(req, res) {
  const asset = await getAssetById(req.params.id, req.user.userId);
  if (!asset) return res.status(404).json({ message: 'Not found' });

  const key = asset.pathOrUrl.split('.amazonaws.com/')[1]; // extract key from URL
  const command = new GetObjectCommand({ Bucket: process.env.S3_BUCKET_NAME!, Key: key });
  const url = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 min
  res.redirect(url);
}
```

The frontend `fetch(previewUrl, { headers: { Authorization: ... } })` pattern still works — the backend validates the JWT, then issues a redirect to the signed S3 URL.

#### 5. New environment variables

Add these to `backend/.env` (and your deployment secrets manager):

```
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=your-dam-bucket
```

#### Bucket policy checklist

- Block all public access — serve files only via pre-signed URLs.
- Enable versioning if you want soft-delete / restore.
- Set a lifecycle rule to expire incomplete multipart uploads after 1 day.
- Restrict IAM permissions to `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on the specific bucket only.

---

## Human vs AI Contribution

This project was built collaboratively between the developer and Claude Code (AI assistant).

| Area | Contributor | Detail |
|---|---|---|
| Planning & architecture | Developer (30%) | Defined tech stack choices (MongoDB over SQLite, JWT auth, 5h token expiry), designed data model, specified filter/search requirements, outlined folder structure, identified pre-commit gate requirements |
| Backend scaffolding | AI (Claude) | Express app setup, Mongoose models, Multer middleware, JWT auth middleware, route wiring |
| API implementation | AI (Claude) | All controllers, asset/auth services, upload/list/preview/download/delete endpoints |
| Frontend scaffolding | AI (Claude) | React + Vite + Tailwind setup, routing, AuthContext, all page and component skeletons |
| UI components | AI (Claude) | UploadPanel (drag-drop), AssetGrid, AssetCard, FilterBar, PreviewModal, ProgressBar, Navbar |
| Auth flows | AI (Claude) | Login/Register pages, token persistence, protected/public route guards, axios interceptor |
| Preview/download | AI (Claude) | Blob fetch pattern with Authorization header (browser elements can't send custom headers) |
| Bug fixes | Developer + AI | Date filter timezone bug (toDate end-of-day fix), tag filter exact→regex fix, MongoDB text index conflict on array field — all diagnosed and fixed by developer, implemented with AI |
| Tests | AI (Claude) | Jest + Supertest integration tests (auth, assets), Vitest + RTL unit tests (UploadPanel, AssetCard, FilterBar) |
| Pre-commit hooks | AI (Claude) | Husky setup, pre-commit script gating TypeScript check → tests → build |
| Documentation | Developer + AI | Developer wrote the human/AI split and challenges; AI produced the README structure and CURSOR_NOTES scaffold |

**Summary:** Developer contributed ~30% through planning decisions, architectural choices, requirement clarification, and hands-on debugging. AI contributed ~70% via code generation, component implementation, and test writing.

---

## Project Structure

```
dam-task/
  backend/
    src/
      models/       # Mongoose schemas (User, Asset)
      routes/       # Express routers (auth, assets)
      controllers/  # Route handlers
      middleware/   # auth (JWT), upload (Multer)
      services/     # Business logic
      types/        # Shared TypeScript interfaces
      app.ts        # Express app setup
      server.ts     # MongoDB connect + server start
    tests/          # Jest + Supertest integration tests
    uploads/        # Uploaded files (gitignored except .gitkeep)
  frontend/
    src/
      api/          # Axios client + API functions
      context/      # AuthContext (React context + hooks)
      components/   # UI components
      pages/        # Route-level page components
      types/        # Shared TypeScript interfaces
    tests/          # Vitest + Testing Library unit tests
  .husky/           # Git hooks
```
