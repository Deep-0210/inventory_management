# Repository Guidelines

## Project Structure

- `backend/` is the TypeScript Express API. `app.ts` configures Express and `index.ts` starts the server. Keep HTTP handling in `Routes/` and `Controller/`, business logic in `services/`, and Mongoose schemas in `Models/`. Email templates live in `View/`.
- `frontend/src/` is the React and Redux Toolkit app. Find UI in `components/`, state in `Store/`, and the Axios client in `Service/`. Static assets live in `frontend/public/` or alongside components. See [frontend/AGENTS.md](frontend/AGENTS.md) for frontend-specific guidance.

## Build, Test, and Development

Run `npm ci` in each package to install its dependencies. Run these commands from the repository root:

- `npm --prefix backend run dev` watches TypeScript and restarts the API. The default port is `3005`.
- `npm --prefix frontend start` runs the React development server on port `3000`.
- In each package, `npm run lint` runs ESLint, `npm run type-check` checks TypeScript, and `npm run build` produces `backend/dist/` or `frontend/build/`. GitHub Actions runs these checks and the relevant tests for package changes.

## Coding Style and Naming

Match surrounding indentation. Backend services typically use four spaces and frontend TSX typically uses two. Use PascalCase for React components, camelCase for functions and hooks, and existing backend filename patterns such as `stock.controller.ts` and `stock.service.ts`. Share types through `backend/types/` and `frontend/src/Types/`.

## Testing

- Run `npm --prefix backend test` for Jest. Place `*.unit.test.ts` files in `backend/__test__/UnitTestCases/` and `*.integration.test.ts` files in `backend/__test__/IntegrationTestCases/`. Exercise the Express app with Supertest and mock database calls as existing tests do.
- Run `npm --prefix frontend test -- --watchAll=false` for Jest and React Testing Library. Keep `*.test.tsx` files near their components, following `frontend/src/App.test.tsx`. Use `--coverage` for a local coverage report.

## Commits and Pull Requests

Use short, action-led commit subjects, following history such as `Add frontend-only CI workflow`. In pull requests, explain the behavior change, list verification commands and results, link related issues when available, and include screenshots for visible UI changes.

## Local Configuration

Use `backend/.env` for local database, JWT, and mail settings. If the API port changes, set `REACT_APP_API` in `frontend/.env` to match. Keep credentials out of Git.
