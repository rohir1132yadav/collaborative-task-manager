# Collaborative Task Manager

Full-stack TypeScript task manager with real-time collaboration, built with:
- Backend: Express + Prisma (PostgreSQL) + Socket.io, DTO validation via Zod.
- Frontend: React (Vite) + Tailwind CSS + React Query + React Hook Form.

## Why PostgreSQL + Prisma
PostgreSQL offers strong consistency and relational modeling for tasks, users, and notifications. Prisma adds type-safe queries, schema migration, and a clear repository/service abstraction.

## Local Setup
Prereqs: Node 18+, PostgreSQL, pnpm/npm, and two env files.

1) Backend
```
cd backend
cp .env.example .env   # create DATABASE_URL + JWT_SECRET + CLIENT_URL
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

2) Frontend
```
cd frontend
npm install
npm run dev
```

Defaults: API http://localhost:5000, Web http://localhost:5173. Socket.io shares the same backend origin.

## API (v1)
- `POST /api/auth/register` `{name,email,password}`
- `POST /api/auth/login` `{email,password}`
- `GET /api/auth/me` (auth)
- `PATCH /api/auth/me` `{name}` (auth)
- `GET /api/tasks` filters: `status,priority,sort,assignedTo,createdBy,overdue`
- `POST /api/tasks` create task
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/users` list selectable teammates (auth)
- `GET /api/notifications` unread for user (auth)
- `POST /api/notifications/:id/read` mark as read (auth)

All task mutations emit `task:updated`; assignment emits `task:assigned` to the assignee room.

## Architecture
- Controllers: translate HTTP → services, handle DTO validation.
- Services: business logic, emit Socket.io events, compose repositories.
- Repositories: Prisma data access (User/Task/Notification).
- Middleware: JWT auth via HttpOnly cookies, Zod validation, error handling.
- Frontend: React Query for server cache + SWR-style updates, Hook Form + Zod validation, Socket.io client to invalidate queries on real-time updates.

## Testing
```
cd backend
npm test
```
Includes unit tests around task service validation/notifications.

## Deployment
- Backend: Render/Railway with `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`.
- Frontend: Vercel/Netlify with `VITE_API_URL` and `VITE_WS_URL` pointing to backend.
- Run `prisma migrate deploy` on backend release.

## Socket.io Integration
- Clients connect with `auth.token` (also set as HttpOnly cookie for REST).
- Rooms: `tasks` (broadcast updates) and `user:{id}` (assignment notifications).

## Trade-offs
- Minimal UI routing (single-page dashboard) to keep focus on collaboration flows.
- Token is stored in localStorage for Socket.io handshake while HTTP uses HttpOnly cookie; could be swapped for short-lived session tokens + refresh path in production.

