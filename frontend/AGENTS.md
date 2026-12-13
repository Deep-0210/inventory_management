# Frontend React & TypeScript Guidelines

Guidelines and coding standards for developing and maintaining the frontend codebase.

## 1. Architecture & Routing
- **Layouts & Nested Routes**: Use React Router v6 `<Outlet />` patterns within `MainLayout.tsx` instead of re-importing the `Header` or duplicating outer layout containers across pages.
- **Route Guards**:
  - Use `ProtectedRoute` for private endpoints requiring authentication.
  - Use `PublicRoute` for unauthenticated routes (`/login`, `/forget-password`) to automatically redirect logged-in users.
  - Use `RoleRoute` for role-restricted routes (e.g., restricted to `superVendor` and `adminVendor`).
- **Error Boundaries**: Wrap application roots with `ErrorBoundary.tsx` to prevent blank white screens during unexpected runtime exceptions.

## 2. React Invariants & State Management
- **No Imperative DOM Queries**: Never use `document.getElementById` or direct DOM property mutation (e.g., toggling input types). Always drive UI and form states declaratively through React state.
- **Responsive Layouts**: Do not attach window dimension listeners (`window.innerHeight`, `window.innerWidth`) in `useEffect` for basic styling. Use responsive Tailwind CSS classes (`min-h-screen`, `w-full`, flexbox/grid).
- **Custom Hooks**: Extract shared logic (such as authentication state, role permissions, and notification triggers) into custom hooks (`useAuth`, `useToast`).
- **Centralized Constants**: Avoid magic strings. Use `src/constants/` (`roles.ts`, `routes.ts`, `apiEndpoints.ts`) for all role checks, navigation links, and endpoint paths.

## 3. API & Data Handling
- **Centralized Axios Client**: Use the configured `apiClient` in `Service/Service.ts` with request interceptors for automatic JWT header attachment.
- **Defensive Property Access**: Backend responses may return lowercase `message` or capitalized `Message`. The API client normalizes both, but components should access response attributes with optional chaining.

## 4. Build, Lint & Test Configurations
- **ESLint**: When using flat config (`eslint.config.mts`), ensure `build/**` and `dist/**` are included in `ignores` to prevent linting bundled production artifacts.
- **Jest in CRA**: When testing with ESM dependencies like `axios`, maintain `"^axios$": "axios/dist/node/axios.cjs"` in `package.json` under `jest.moduleNameMapper`.
- **Verification Commands**: Ensure all code changes pass:
  - `npm run type-check` (`tsc --noEmit`)
  - `npm run lint` (`eslint . --ext .js,.ts,.jsx,.tsx`)
  - `npm test -- --watchAll=false`
