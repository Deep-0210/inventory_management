# Inventory API

The TypeScript Express service exposes vendor profiles, catalog management, stock requests, and account recovery. `app.ts` assembles the application. `index.ts` starts the standalone server and exports the application for the existing Vercel deployment entry point.

## Configuration

Use `backend/.env` for local execution. For a Vercel deployment, set the same variable names in the backend project's environment settings.

| Variable | Purpose |
| --- | --- |
| `Server_Port` | HTTP port. Defaults to `3005`. |
| `Database_Connection` | MongoDB URI. A URI without a database name uses `inventory`. Defaults to `mongodb://127.0.0.1:27017/inventory`. |
| `JWT_SECRETE_KEY` | Required signing secret. Use a random value of at least 32 bytes in production and store it only in the backend environment. |
| `CLIENT_ORIGIN` | Comma-separated trusted frontend origins. Defaults to the local frontend in development and `https://deep-inventory.vercel.app` in production. Use exact HTTPS origins for deployed browsers. |
| `Mail_Email` | Gmail SMTP account for invitation, recovery, and stock notifications. |
| `Mail_Secret` | Gmail app password for that account. |
| `Mail_Subject` | Default subject for email codes. Defaults to `OTP from Inventory Management`. |

`REDIS_URL` configures the optional Redis client. `AWS_REGION` and `SQS_QUEUE_URL` configure the standalone email worker, which uses the AWS credential provider chain.

## API and data

- `GET /health` checks that the application responds. `/api-docs` serves the API reference.
- Browser sign-in uses `POST /auth/session` and a Secure, HttpOnly session cookie in production. API clients obtain a bearer token from `POST /auth/login`. Both can revoke their session with `POST /auth/logout`. Sessions expire after two hours. Password resets and role changes invalidate existing sessions for that account.
- New and reset passwords need at least 15 characters and at most 72 UTF-8 bytes. The email availability endpoint requires an Admin Vendor or Super Vendor session.
- Request decisions require a pending record assigned to the signed-in vendor. Decision emails and stock request notifications are best-effort. The API records the request or decision before attempting to deliver email.
- Recovery and registration codes expire after ten minutes. Request a new code after an interrupted verification or when a previously issued code expires.

To use the app, provision an initial super vendor in MongoDB with a bcrypt password hash and a `vendorRef` equal to the account's own `_id`. Use a separate account for a public-facing demo. The application creates additional accounts through administrator invitations.

## Public deployment

Deploy the updated backend before the frontend. Existing users sign in again once the new session flow is active. The frontend forwards `/api` to the backend through its Vercel config. Set the API project's `CLIENT_ORIGIN` to the public frontend origin.

Configure Vercel Firewall limits for sign-in, password recovery, and account invitations. Review the frontend and API domains because browser traffic uses the frontend's `/api` prefix. In Atlas, use a dedicated database user limited to the inventory database, allowlist your deployment's egress IPs where available, and enable and verify backups. Enable MFA on the hosting and database administration accounts.

## Development

```sh
npm ci
npm run dev
npm run lint
npm run type-check
npm test
npm run build
```

Run `npm start` after building to start the compiled API. Run the optional email worker with `node dist/worker/worker.js` after configuring its queue. Registration and recovery currently send codes directly from the API.

Update `swagger-output.json` when the API contract changes. To generate a draft for comparison, run `node swagger-autogen.js` from this directory.
