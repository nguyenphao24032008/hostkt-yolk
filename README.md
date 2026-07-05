# HostKT Yolk — MVP auth scaffold

This repository contains an initial scaffold for a Minecraft server management panel (MVP):
- Next.js + TypeScript frontend
- API routes for auth
- Prisma ORM with MySQL
- Email verification and password reset via email
- JWT-based access tokens (HTTP-only cookies) and refresh-token sessions stored in DB
- Basic role model: ADMIN, MANAGER, USER

Quickstart

1. Copy .env.example to .env and fill values (MySQL, SMTP, JWT secret, NEXT_PUBLIC_BASE_URL).
2. Install dependencies:
   npm install
3. Generate Prisma client and run migration:
   npx prisma migrate dev --name init
4. Run dev server:
   npm run dev

Docker (optional)

A docker-compose.yml is included for a local MySQL instance and Adminer.

What's included
- API routes: /api/auth/register, /api/auth/verify-email, /api/auth/login, /api/auth/logout, /api/auth/request-password-reset, /api/auth/reset-password
- Admin endpoints for user listing and role assignment (requires admin role)

Next steps
- Add server provisioning, daemon/RCON integration
- Add UI for server management
- Add tests
