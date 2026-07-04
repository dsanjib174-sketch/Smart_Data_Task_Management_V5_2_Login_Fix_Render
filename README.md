# Smart Data Task Management SaaS V6.0

Node.js + Express + PostgreSQL SaaS application for Render deployment.

## Main Modules

- Smart Data Super Admin Portal
- Advanced dashboard and analytics starter
- Client creation
- Subscription plans
- Subscription invoice generation
- Smart Data employee user creation
- Client Admin Portal
- Client user creation
- Role based access
- Task management
- QR complaint register
- PostgreSQL multi-tenant structure

## Default Super Admin Login

Email: `admin@smartdata.local`
Password: `Admin12345`

You can change this in Render environment variables.

## Render Settings

If Render shows Build Command and Start Command fields, use:

Build Command:
```bash
npm install && npm run db:init && npm run seed
```

Start Command:
```bash
npm start
```

If Render is using `render.yaml`, the commands are already included.

## Required Environment Variables

```env
NODE_ENV=production
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=any-long-random-secret
APP_NAME=Smart Data Task Management
SETUP_KEY=SETUP2026
SUPERADMIN_EMAIL=admin@smartdata.local
SUPERADMIN_PASSWORD=Admin12345
SUPERADMIN_NAME=Super Admin
```

## PostgreSQL

Use Neon, Supabase, Aiven or Render PostgreSQL.

Connection string example:

```env
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
```

## Emergency Super Admin Setup

After deploy, open:

```text
https://your-app.onrender.com/setup-admin?key=SETUP2026
```

This will create or reset the Super Admin account.

## Local Run

```bash
npm install
cp .env.example .env
npm run db:init
npm run seed
npm start
```

Open:

```text
http://localhost:3000/login
```

## Notes

This is a professional SaaS base version. For full selling version, next upgrades should include:

- PDF invoice print
- Email sending
- WhatsApp integration
- File uploads
- QR code image generator
- Client logo branding
- More analytics charts
- Payment gateway
- Audit export
