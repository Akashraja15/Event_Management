<<<<<<< HEAD
# Event Management Portal

A runnable full-stack event scheduling and administration practical built with React, Node.js, Express, Prisma, SQLite and Socket.IO.

## Requirements
- Node.js 18.19.0 (frontend uses Vite 6.4.1 and @vitejs/plugin-react 4.7.0 for Node 18 compatibility)
- npm 10+

## Node.js 18 compatibility
The frontend is pinned to Vite 6.4.1 and @vitejs/plugin-react 4.7.0 so it can run with Node.js 18.19.0. If you previously installed dependencies with Vite 7, remove `frontend/node_modules` and `frontend/package-lock.json` before running `npm install` again.

## Project structure
```
event-management-portal/
  backend/
    prisma/schema.prisma
    prisma/seed.js
    src/                 # Express API, auth, event/category routes and Socket.IO
    uploads/             # uploaded photos (created automatically)
    .env.example
  frontend/
    src/main.jsx
    src/style.css
```

## Run locally
Open two terminals.

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Windows PowerShell alternative: Copy-Item .env.example .env
# Change JWT_SECRET in .env before sharing/deploying.
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```
API: http://localhost:5000/api/health

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

If the API is not running on localhost:5000, create `frontend/.env` with:
```
VITE_API_URL=http://your-api-host:5000
```
Restart Vite after changing the environment file.

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@12345` |
| User | `eventuser` | `User@12345` |

Change demo passwords and JWT_SECRET before deployment. The seed command is safe to run repeatedly; existing users are not overwritten. It also creates a sample already-published event so the event list is not empty on first run.

## Features
- JWT login with bcrypt password verification and an 8-attempt / 15-minute login limiter.
- One active browser session per user. A successful new login increments the user's session version, invalidates old API tokens, and sends a Socket.IO `force-logout` event to existing browser sessions.
- Create events with title, description, nested category, up to 8 images (JPG/PNG/WebP, 5 MB each), publication date/time and IANA timezone.
- Publication timestamps are stored as UTC instants. Public event listing only returns events where `publishAt <= now` and `deletedAt IS NULL`.
- Public list converts publication time into the requested `timeZone` query parameter.
- Admin event filters: all active, published, waiting/not published, and trash.
- Admin soft delete, permanent delete (including uploaded files), and restore endpoint.
- Nested categories: create a root category or select any existing category as parent.
- Request validation, upload limits, Helmet, CORS and indexed publication/deletion fields.

## API reference
All endpoints except `POST /api/auth/login` and `GET /api/health` require:
```
Authorization: Bearer <JWT>
```

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | `{ "username": "admin", "password": "Admin@12345" }` |
| GET | `/api/auth/me` | Logged in | Current user |
| POST | `/api/auth/logout` | Logged in | Invalidate current session |
| POST | `/api/events` | Logged in | Create event; multipart fields below |
| GET | `/api/events?timeZone=Asia/Kolkata` | Logged in | Published events only, local display timestamp |
| DELETE | `/api/events/:id` | Owner/Admin | Soft delete an event |
| GET | `/api/events/admin/all?status=all` | Admin | `all`, `published`, `waiting`, or `deleted` |
| DELETE | `/api/events/admin/:id?mode=soft` | Admin | Soft delete; `mode=permanent` permanently deletes |
| PATCH | `/api/events/admin/:id/restore` | Admin | Restore soft-deleted event |
| GET | `/api/categories` | Logged in | Nested category tree |
| POST | `/api/categories` | Admin | `{ "name": "Meetups", "parentId": 1 }`; omit/null parentId for root |
| DELETE | `/api/categories/:id` | Admin | Delete only if no events or child categories reference it |

### Create event request (multipart/form-data)
- `title`: 3–150 characters
- `description`: 5–5000 characters
- `categoryId`: existing category ID
- `publishAt`: ISO-8601 datetime including UTC offset, e.g. `2027-01-15T10:30:00+05:30`
- `timeZone`: IANA zone, e.g. `Asia/Kolkata`
- `photos`: optional repeated file field, maximum 8 files

Example with curl:
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "title=Product Launch" \
  -F "description=Launch event for our new product." \
  -F "categoryId=1" \
  -F "publishAt=2027-01-15T10:30:00+05:30" \
  -F "timeZone=Asia/Kolkata" \
  -F "photos=@./poster.png"
```

## Timezone behaviour (important practical note)
A timezone is not just a label or a fixed UTC offset. The browser's `datetime-local` input has no timezone information, so the UI interprets the selected date/time in the device's current IANA timezone and sends the equivalent ISO timestamp with UTC offset (`toISOString()` produces UTC). The backend stores that absolute instant in SQLite as a UTC `DateTime`. The public API compares the stored instant with the server's current instant, so an event cannot appear early merely because the viewer is in another timezone. The API then formats the event's publication time using the viewer's requested IANA `timeZone`. For example, the same publication instant can display as 10:30 in Asia/Kolkata and 05:00 in UTC while representing the same moment.

## Verify single-login scenario
1. Sign in as `eventuser` in Safari (or browser window A).
2. Sign in as `eventuser` in Chrome (or browser window B).
3. Window A receives `force-logout` through Socket.IO and returns to the login page. Any later API request from A is rejected because its session version is stale.
4. Window B remains active. Repeat in reverse to verify the other direction.

## Practical notes / production hardening
- SQLite is used so the assignment runs without installing a separate database server. Prisma schema can be migrated to PostgreSQL by changing the datasource provider and `DATABASE_URL`.
- Uploaded files are stored locally under `backend/uploads`; back them up with the database. For production, use object storage (S3) and malware/content inspection.
- This demo keeps the JWT in browser localStorage for straightforward assignment execution. For production, prefer secure, HttpOnly, SameSite cookies plus CSRF protection, HTTPS, stronger password policy, audit logs and secret management.
- Soft-deleted events remain in the database and their files remain available until permanent deletion. Permanent deletion cascades photo metadata and removes files.
- The admin dashboard shows the creator, category, publication status, and media filenames/count. The uploaded images are visible on the public event cards after publication.
=======
# Event_Management
>>>>>>> 388d725da218fca51da66737c60fe6395d3c3a1a
