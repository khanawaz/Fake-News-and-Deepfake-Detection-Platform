# Backend

Express + Prisma API layer for the fake news and deepfake detection platform.

## Stack

- Node.js
- Express
- Prisma ORM
- Neon PostgreSQL
- JWT auth
- Cloudinary image upload support
- Brevo or SMTP email support

## Main Features

- Signup, login, email verification, password reset
- Protected fake news and deepfake detection endpoints
- Detection history persistence
- Admin user and detection management
- ML service integration via FastAPI

## Environment

Create `backend/.env` and configure:

```env
PORT=4000
DATABASE_URL=postgresql://...
JWT_SECRET=...
ML_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
BREVO_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Run Locally

```bash
npm install
npx prisma db push
npm run dev
```

## Key Paths

- `server.js` app entry
- `prisma/schema.prisma` database schema
- `src/routes/` HTTP routes
- `src/services/` business logic
- `src/repositories/` Prisma data access
- `src/utils/mlClient.js` ML service bridge
