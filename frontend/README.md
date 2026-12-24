# FindIt frontend foundation

The initial frontend foundation uses React, Vite, Tailwind CSS v4, React Router,
Axios, TanStack Query, Zustand, React Hook Form, and Zod. The root route is a
visual foundation preview; authentication, user, and admin pages are reserved
for the next implementation phase.

## Windows setup

From PowerShell:

```powershell
cd D:\Lost-and-Found-Portal\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Vite starts at `http://localhost:5173` by default. Change `VITE_API_URL` in
`.env.local` if the backend URL differs. Its default is
`http://localhost:5000/api`.

Useful checks:

```powershell
npm run lint
npm run build
```

## Foundation map

- `src/components/common`: button, input, modal, loader, skeleton, and toast UI.
- `src/components/layout`: shared brand and page-width components.
- `src/components/items`: reusable, data-driven item card.
- `src/layouts`: public, authentication, and dashboard layout shells.
- `src/pages/public`: the initial responsive welcome preview.
- `src/pages/auth`, `src/pages/user`, `src/pages/admin`: reserved page modules.
- `src/routes`: React Router route tree.
- `src/services/api.js`: Axios client with cookie credentials enabled.
- `src/services/queryClient.js`: shared TanStack Query client.
- `src/store/authStore.js`: in-memory auth state; the HTTP-only cookie remains
  the authentication source and is never copied into browser storage.
- `src/hooks`: auth selector and Zod-backed React Hook Form helper.
- `src/utils`: small shared utilities.

No sample records are hardcoded into API services.
