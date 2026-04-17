# Frontend

Next.js 16 App Router frontend for the fake news and deepfake detection platform.

## Stack

- Next.js 16
- React 19
- Tailwind CSS v4
- Framer Motion
- React Query
- Zustand

## Main Features

- Marketing landing page
- Auth flows: signup, login, verify email, reset password
- Protected user dashboard
- Fake news analyzer UI
- Deepfake upload UI
- Detection history view
- Admin pages for users and detections

## Run Locally

1. Create `frontend/.env.local` or copy from `.env.example`
2. Set:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

3. Start the app:

```bash
npm install
npm run dev
```

## Key Paths

- `src/app/` route structure
- `src/components/` UI building blocks
- `src/services/` backend API clients
- `src/store/authStore.js` persisted auth state
- `src/hooks/useAuth.js` protected route hydration-safe guard
