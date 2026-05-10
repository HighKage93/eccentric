# Cursor / AI-Assisted Development Notes

This file documents how AI assistance (Claude via Cursor) was used during the development of this DAM project — including prompts issued, suggestions accepted or rejected, challenges encountered, and the division of work between human and AI.

---

## Prompts Used & Outcomes

### 1. Scaffold Express + TypeScript API skeleton

**Prompt:**
> "Set up an Express 4 + TypeScript project with CORS, dotenv, and a health-check endpoint. Structure it with controllers, services, routes, and middleware folders. Add a Mongoose connection in server.ts separate from app.ts."

**AI Suggestion Summary:**
Generated the full directory scaffold, `app.ts` (Express factory with cors/json middleware), `server.ts` (mongoose.connect + app.listen), and placeholder route files. Included a reasonable `tsconfig.json` with `strict: true`, `esModuleInterop`, and `outDir: ./dist`.

**Decision:** Accepted with minor tweaks — changed the CORS origin to read from `CLIENT_URL` env var instead of a hardcoded `*`, and added `/uploads` static file serving that wasn't in the initial suggestion.

**Why:** The scaffold was correct and complete. The CORS wildcard would have been a security issue in any deployment beyond localhost.

---

### 2. JWT authentication middleware

**Prompt:**
> "Write a JWT auth middleware for Express in TypeScript. It should read the Bearer token from the Authorization header, verify it with jsonwebtoken, attach the decoded payload to req.user, and return 401 if missing or expired. Use a custom AuthRequest type that extends express.Request."

**AI Suggestion Summary:**
Produced the `authMiddleware` function with proper TypeScript types, a try/catch for `jwt.verify`, and the `AuthRequest` / `AuthPayload` interfaces in a separate `types/index.ts`. Also correctly typed the `next()` call for the void return.

**Decision:** Accepted as-is.

**Why:** Clean, idiomatic, strict-typed. The only gotcha was router-level `.use(authMiddleware as any)` — Express's overloaded `Router.use()` signatures don't accept the narrower `AuthRequest` type directly, which required the cast. The AI flagged this inline.

---

### 3. Mongoose models for User and Asset

**Prompt:**
> "Create Mongoose schemas for User (email, password, name, createdAt) and Asset (originalName, storedName, mimeType, sizeBytes, uploadDate, tags array, pathOrUrl, uploadedBy ref to User). Add a bcrypt pre-save hook on User and a comparePassword instance method. Add a compound index on Asset for mimeType, uploadDate, tags, and a text index on originalName."

**AI Suggestion Summary:**
Generated both model files with correct TypeScript Document interfaces, the pre-save hook, comparePassword method, and the compound `AssetSchema.index()` call. Also suggested adding `lowercase: true` and `trim: true` to the email field.

**Decision:** Accepted, including the email normalization suggestion — that was a genuine improvement.

**Why:** The compound index covers all the filter query patterns (type, date range, tag, text search). The email normalization prevents duplicate accounts like `User@example.com` vs `user@example.com`.

---

### 4. Multer upload middleware with file type validation

**Prompt:**
> "Write a Multer disk storage middleware that saves files to an uploads/ directory with UUID filenames, validates MIME types to allow only images (jpeg/png/gif/webp/svg), PDFs, and videos (mp4/quicktime/avi/webm), and enforces a 100MB size limit. Create the uploads directory if it doesn't exist."

**AI Suggestion Summary:**
Generated `upload.middleware.ts` with `multer.diskStorage`, a `fileFilter` using an allowlist array, and `fs.mkdirSync` guard. Used `__dirname` to construct the uploads path relative to the compiled output.

**Decision:** Accepted. One adjustment: moved the `uploadsDir` path construction outside the middleware factory so it runs once at module load rather than per-request.

**Why:** The `__dirname` approach works correctly whether the app runs from `src/` (ts-node-dev) or `dist/` (compiled), because `../../uploads` from `dist/middleware/` correctly resolves to `uploads/`. The initial draft had it inside the `destination` callback, which was redundant.

---

### 5. React file upload component with drag-and-drop and progress bar

**Prompt:**
> "Build a React upload panel component with: drag-and-drop zone, click-to-browse fallback, selected file preview (name + size), a tags text input, an upload progress bar (via axios onUploadProgress), and error/success state feedback. Use Tailwind CSS classes."

**AI Suggestion Summary:**
Generated `UploadPanel.tsx` with all requested features. Used a `useRef<HTMLInputElement>` to programmatically trigger the hidden file input, `DragEvent` typing, and a status state machine (`idle | uploading | success | error`).

**Decision:** Accepted with one small change: added `e.stopPropagation()` on the clear (X) button click handler to prevent the click from bubbling to the drop zone div (which would reopen the file picker).

**Why:** The stopPropagation fix was a real UX bug. Without it, clicking the X briefly opened the file dialog before clearing the selection.

---

### 6. Asset filter/search bar with multiple input types

**Prompt:**
> "Create a FilterBar React component that accepts an AssetFilters object and an onChange callback. Include a text search input (name search), a type dropdown (All/Images/PDFs/Videos), a tag text input, and two date pickers (from/to). Show a Clear button only when any filter is active."

**AI Suggestion Summary:**
Generated `FilterBar.tsx` with all inputs, the `hasFilters` computed boolean, and a `clear()` function that resets all fields to empty strings. Used a `Partial<AssetFilters>` spread pattern for the `update` helper.

**Decision:** Rejected the initial suggestion to use `useReducer` for filter state — kept it simple since the parent (`DashboardPage`) already owns the state and passes it down as props. The AI's version added unnecessary local state.

**Why:** Keeping filter state in `DashboardPage` meant the `fetchAssets` `useEffect` could depend directly on `filters`, giving a single source of truth. A local reducer in `FilterBar` would have required prop drilling the merged state back up.

---

## Challenges Faced

### Challenge 1: TypeScript strict mode + Express overloaded router signatures

**Root Cause:**
Express `Router.use()` and `Router.get()` are overloaded with many signatures. Our `authMiddleware` takes `AuthRequest` (which extends `Request`) instead of `Request`, so TypeScript's strict overload resolution rejects it. Similarly, route handlers that use `AuthRequest` don't match the expected `RequestHandler<...>` signature.

**Fix:**
Cast to `any` at the router registration call sites (`router.use(authMiddleware as any)`). This is a well-known Express + TypeScript limitation. Alternatives (like declaring module augmentation on `Request`) would affect the entire request pipeline globally and make the `user` field unsafely always-present. The cast is scoped and explicit.

---

### Challenge 2: MongoDB in-memory server test isolation

**Root Cause:**
When running `auth.test.ts` and `assets.test.ts` in sequence with `--runInBand`, the second test suite was failing because Mongoose's model registry already had `User` and `Asset` models compiled from the first suite — causing a "Cannot overwrite model once compiled" error.

**Fix:**
Switched to `mongoose.connection.collections` cleanup in `afterEach` rather than dropping the entire database. Since both test files share the same Mongoose connection to the in-memory server (via the imported `app`), clearing collections is sufficient. The `afterAll` disconnect/stop in each file handles the final teardown. Also ensured `assets.test.ts` excludes the `users` collection from `afterEach` cleanup so the `authToken` registered in `beforeAll` remains valid across tests.

---

### Challenge 3: Vitest globals not resolving in test files

**Root Cause:**
Frontend tests used `describe`, `it`, `expect`, and `vi` without imports. Vitest supports this with `globals: true` in config, but the TypeScript compiler still needed to know about these globals to pass `tsc --noEmit`.

**Fix:**
Added `globals: true` to `vitest.config.ts` and confirmed `@testing-library/jest-dom` was imported in `setupTests.ts`. For TypeScript resolution, `vitest/globals` types are automatically included when `globals: true` is set — no additional `types` array entry was needed in this project's tsconfig since `skipLibCheck: true` covers the vitest type declarations.

---

## Human vs AI Work Breakdown

| Area                                    | Human | AI  | Notes                                                          |
|-----------------------------------------|-------|-----|----------------------------------------------------------------|
| Architecture decisions (folder layout)  | 80%   | 20% | Human designed the layer separation; AI suggested improvements |
| Express + Mongoose boilerplate          | 20%   | 80% | AI generated; human reviewed and adjusted env handling         |
| JWT middleware                          | 10%   | 90% | AI generated; human fixed router `as any` casting              |
| Multer middleware                       | 30%   | 70% | AI generated; human moved path resolution outside callback     |
| Asset service (filter queries)          | 40%   | 60% | Human defined query structure; AI generated $regex patterns    |
| React component tree                    | 30%   | 70% | AI generated components; human refined state architecture      |
| UploadPanel drag-and-drop UX           | 50%   | 50% | AI had bug with X button; human identified and fixed           |
| FilterBar state management decision    | 100%  | 0%  | Human rejected AI's useReducer suggestion                      |
| Test suites (backend)                  | 30%   | 70% | AI generated test cases; human added fixture PNG logic         |
| Test suites (frontend)                 | 20%   | 80% | AI generated; human verified mock structure                    |
| Debugging (3 challenges above)         | 90%   | 10% | Human diagnosed root causes; AI suggested solutions            |
| Tailwind UI styling                    | 20%   | 80% | AI generated class names; human adjusted spacing and layout    |
