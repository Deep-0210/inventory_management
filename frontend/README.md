# Inventory Frontend

The React and TypeScript application provides sign-in, password recovery, vendor management, catalog editing, and stock request tracking.

## Local development

Run `npm ci` followed by `npm start` in this directory. The development server listens on port 3000. The local API defaults to `http://localhost:3005`. Set `REACT_APP_API` in `.env` to use a different development API.

Production browser requests use the same-origin `/api` path. The rewrite in `vercel.json` forwards it to the backend so the browser can use a first-party HttpOnly session cookie. Set the backend's `CLIENT_ORIGIN` to the frontend origin. Update the rewrite destination if the API hostname changes.

Run `npm run lint`, `npm run type-check`, `npm test -- --watchAll=false`, and `npm run build` before opening a pull request.

## Code map

- `src/App.tsx` defines routes. `components/routes/` validates the session and applies role gates before rendering protected pages.
- `components/layout/` holds the shared layout, and `components/UserMainPage/` contains the catalog and vendor management pages.
- `src/Store/Index.ts` owns the active user's profile. Use the typed hooks and `useAuth()` for session-aware rendering.
- `src/Service/Service.ts` is the shared Axios client. Check the response's `ok` field for HTTP success and catch connection failures.
- `src/constants/` holds application routes, endpoint paths, and role names. `src/App.test.tsx` covers the sign-in screen.

See [frontend contributor guidance](AGENTS.md) for implementation conventions.
