# Inventory Frontend

The React and TypeScript application provides sign-in, password recovery, vendor management, catalog editing, and stock request tracking.

## Local development

Run `npm ci` followed by `npm start` in this directory. The development server listens on port 3000. The API defaults to `http://localhost:3005`. Set `REACT_APP_API` in `.env` before starting or building to use another API. For separate production deployments, set `CLIENT_ORIGIN` on the backend to the frontend's origin.

Run `npm run lint`, `npm run type-check`, `npm test -- --watchAll=false`, and `npm run build` before opening a pull request.

## Code map

- `src/App.tsx` defines routes. `components/routes/` validates the session and applies role gates before rendering protected pages.
- `components/layout/` holds the shared layout, and `components/UserMainPage/` contains the catalog and vendor management pages.
- `src/Store/Index.ts` owns the active user's profile. Use the typed hooks and `useAuth()` for session-aware rendering.
- `src/Service/Service.ts` is the shared Axios client. Check the response's `ok` field for HTTP success and catch connection failures.
- `src/constants/` holds application routes, endpoint paths, and role names. `src/App.test.tsx` covers the sign-in screen.

See [frontend contributor guidance](AGENTS.md) for implementation conventions.
