# Deep Inventory

![Deep Inventory — vendor inventory and stock management](frontend/public/social-preview.jpg)

**A full-stack inventory management portal that connects vendor catalogs, stock requests, and account management across a vendor network.**

[Live demo](https://deep-inventory.vercel.app/) · [Live API health check](https://deep-inventory-api.vercel.app/health) · [Developer portfolio](https://deeppatel-dev.vercel.app/projects)

Deep Inventory covers the complete stock request workflow. A vendor can browse its parent catalog and submit a request, the parent can review and respond, and the vendor can track the decision. Managers can maintain inventory and invite subordinate accounts through email verification.

The application combines a responsive React frontend with a TypeScript REST API and MongoDB persistence.

## Explore the application

Open the live demo to see the sign-in page, role access guide, and theme switch. An invited account is required to access the workspace. The screenshots below show the authenticated experience with sample records.

| Vendor workspace | Admin Vendor request inbox |
| --- | --- |
| [![Vendor catalog and request history](docs/screenshots/vendor-workspace.jpg)](docs/screenshots/vendor-workspace.jpg) | [![Incoming and outgoing stock requests](docs/screenshots/admin-requests.jpg)](docs/screenshots/admin-requests.jpg) |
| **Inventory management (light mode)** | **Super Vendor account directory** |
| [![Inventory catalog and stock editor](docs/screenshots/inventory.jpg)](docs/screenshots/inventory.jpg) | [![Vendor account search and role filtering](docs/screenshots/super-vendor-directory.jpg)](docs/screenshots/super-vendor-directory.jpg) |

## What the application does

- **Stock catalogs** — add, edit, and remove products with their available quantities and unit prices.
- **Stock requests** — browse a parent catalog, submit requests, review incoming requests, accept or reject them, and track their history.
- **Vendor management** — invite accounts, verify email addresses with one-time codes, manage eligible direct reports, and assign roles.
- **Account access** — sign in, update profile details, recover a password through email, and sign out securely.
- **User experience** — responsive workspaces, dark and light themes, accessible loading indicators, and form validation.

Requests retain the product name, quantity, and unit price recorded at submission. Accepting or rejecting a request updates its status. Catalog quantity changes are made through inventory management.

### Account roles

| Capability | Vendor | Admin Vendor | Super Vendor |
| --- | --- | --- | --- |
| Update own profile | Yes | Yes | Yes |
| Browse parent stock and send requests | With a parent | With a parent | With a parent |
| Manage own catalog and respond to requests | — | Yes | Yes |
| Invite and manage direct vendor accounts | — | Vendor and Admin Vendor | All supported roles |
| Search and filter the vendor directory by role | — | — | Yes |

The API validates roles and account ownership independently of the frontend navigation. A delegated Super Vendor manages its own branch of the network.

## Technical architecture

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Redux Toolkit, React Router, Tailwind CSS, Material Tailwind, Axios |
| Backend | Node.js, Express, TypeScript, Joi |
| Persistence | MongoDB, Mongoose |
| Authentication and email | JSON Web Tokens, bcrypt, Nodemailer |
| Testing and quality | Jest, Supertest, React Testing Library, ESLint, TypeScript |
| Delivery | Vercel, GitHub Actions |

```mermaid
flowchart LR
    Browser["Browser / React"] -->|HTTPS /api| API["Express REST API"]
    API --> Services["Business logic and role checks"]
    Services --> DB[("MongoDB")]
    Services --> Mail["Email notifications and verification"]
```

Production browser requests use a same-origin Vercel rewrite. The local React development server connects directly to the API. Controllers handle HTTP requests, services enforce business rules, and Mongoose models manage persistence.

### Security controls

- HttpOnly session cookies in production with secure transport and origin validation for browser writes.
- Sessions expire after two hours. Logout, password resets, and role changes invalidate affected sessions.
- bcrypt password hashing and hashed, expiring one-time verification codes.
- Server-side account ownership checks, rate limiting, input validation, explicit response fields, and security headers.

## Repository structure

```text
inventory_management/
├── backend/
│   ├── Routes/          REST endpoints
│   ├── Controller/      HTTP request handling
│   ├── services/        Business logic
│   ├── Models/          MongoDB schemas
│   ├── Middleware/      Session authentication
│   ├── Validation/      Request validation
│   ├── config/          Environment configuration
│   ├── View/            Email templates
│   └── __test__/        Unit and integration tests
├── frontend/
│   ├── public/          Static assets and search metadata
│   └── src/
│       ├── components/  Application pages and layouts
│       ├── Service/     Shared API client
│       ├── Store/       Redux state
│       └── constants/   Routes, roles, and API paths
├── docs/screenshots/    Workspace previews
└── .github/workflows/   Automated quality checks
```

## Run locally

### 1. Install the prerequisites

- [Git](https://git-scm.com/downloads)
- [Node.js 24 LTS](https://nodejs.org/en/download) and npm, which match the version used in CI.
- [MongoDB Community Edition](https://www.mongodb.com/docs/manual/administration/install-community/) running locally, or a separate MongoDB Atlas development database.
- A Gmail account with an [app password](https://support.google.com/accounts/answer/185833) if you want to test invitations, password recovery, and email notifications.

MongoDB Compass is useful for viewing data. Start the MongoDB server when using a local database.

### 2. Clone and install dependencies

Use a GitHub account with access to the repository. The current application and setup guide are on the `dev` branch. Run the following commands in a terminal.

```sh
git clone --branch dev https://github.com/Deep-0210/inventory_management.git
cd inventory_management
npm --prefix backend ci
npm --prefix frontend ci
```

### 3. Configure the environment

Create `backend/.env`. Generate a fresh signing key with Node.js.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use the generated value for `JWT_SECRETE_KEY` in the following configuration.

```dotenv
Server_Port=3005
Database_Connection=mongodb://127.0.0.1:27017/inventory
JWT_SECRETE_KEY=replace-with-your-generated-key
CLIENT_ORIGIN=http://localhost:3000
Mail_Email=
Mail_Secret=
Mail_Subject="OTP from Inventory Management"
```

| Variable | Configuration |
| --- | --- |
| `Server_Port` | Backend HTTP port. The default is 3005. |
| `Database_Connection` | Connection URI for your development database. Atlas users can copy the driver URI from the Atlas dashboard and specify the `inventory` database. URL-encode special characters in credentials. |
| `JWT_SECRETE_KEY` | Private signing key for sessions and verification codes. Use the generated 64-character hexadecimal value. Production requires at least 32 bytes. |
| `CLIENT_ORIGIN` | The exact frontend origin, including protocol and port. |
| `Mail_Email` | Gmail address used to send notifications. |
| `Mail_Secret` | Gmail app password. Enable 2-Step Verification before generating one. |
| `Mail_Subject` | Default subject for verification emails. |

For Atlas, allow your development machine's IP address and use a database user with read/write access to the development database. Gmail settings may be left empty for basic sign-in and inventory management after provisioning the first account. Invitations and password recovery require working mail credentials.

Create `frontend/.env`.

```dotenv
REACT_APP_API=http://localhost:3005
```

Use `localhost` consistently for both the frontend and API so local session cookies work. Both environment files are ignored by Git. Keep database and signing credentials in the backend configuration.

### 4. Create the first local Super Vendor

A fresh database starts empty. Provision the first account against an empty development database before attempting to sign in.

Build the backend and open the Node.js REPL from its directory.

```sh
cd backend
npm run build
node
```

At the Node prompt, enter `.editor`, paste the JavaScript block below, and press **Ctrl+D** to execute it. Replace the example email with an address you control if you plan to test password recovery. The command generates a password for the new account and prints it in your terminal.

```js
const { randomBytes } = require('node:crypto');
const { Types } = require('mongoose');
const bcrypt = require('bcrypt');
const { User } = require('./dist/Models/user.model');
const { connectDb, disconnectDb } = require('./dist/db/db.connect');

await (async () => {
    await connectDb();
    try {
        if (await User.exists({})) {
            throw new Error('This database already contains a user.');
        }

        const id = new Types.ObjectId();
        const email = 'owner@example.com';
        const password = randomBytes(24).toString('base64url');

        await User.create({
            _id: id,
            vendorRef: id,
            email,
            firstName: 'Local',
            lastName: 'Owner',
            country: 'India',
            city: 'Surat',
            role: 'superVendor',
            password: await bcrypt.hash(password, 10),
        });

        console.log('Email:', email);
        console.log('Password:', password);
    } finally {
        await disconnectDb();
    }
})();
```

Save the generated credentials securely. The account refers to itself as the top-level vendor and can invite subsequent accounts through the application. Enter `.exit` and then run `cd ..` to return to the repository root.

### 5. Start the application

Start the backend in one terminal, from the repository root.

```sh
npm --prefix backend run dev
```

Open a second terminal at the repository root and start the frontend.

```sh
npm --prefix frontend start
```

| Service | URL |
| --- | --- |
| Frontend | [http://localhost:3000](http://localhost:3000) |
| API health | [http://localhost:3005/health](http://localhost:3005/health) |

The backend watches TypeScript changes and restarts automatically. Sign in with the generated Super Vendor credentials.

### 6. Try the complete workflow

1. Open **Inventory** and add a product such as Packing tape with quantity 50 and a unit price.
2. Open **Vendors** and invite a Vendor using another email address you control. Complete verification with the emailed six-digit code.
3. Sign out, sign in as the new Vendor, and request an item from the parent catalog.
4. Sign back in as the Super Vendor and accept or reject the request.
5. Sign in as the Vendor to see the updated request history.

## API overview

The REST endpoints are available under these groups on the backend. Production frontend requests use the `/api` prefix. API clients can obtain a JWT from `POST /auth/login` and send it as an Authorization Bearer header.

| Method and route | Purpose |
| --- | --- |
| `GET /health` | Check API availability |
| `POST /auth/session`, `POST /auth/login` | Create a browser or API session |
| `GET /auth/me`, `PATCH /auth/me`, `POST /auth/logout` | View and update a profile, and sign out |
| `POST /auth/password-resets`, `POST /auth/password-resets/verify`, `POST /auth/password-resets/complete` | Password recovery |
| `POST /auth/users/check-email`, `POST /auth/users/invitations`, `POST /auth/users` | Validate, invite, and create accounts |
| `PATCH /auth/users/:userId`, `DELETE /auth/users/:userId` | Manage eligible direct accounts |
| `GET /stock/items`, `POST /stock/items`, `PATCH /stock/items/:stockId`, `DELETE /stock/items/:stockId` | Manage inventory |
| `GET /stock/parent-items` | Browse the parent catalog |
| `GET /stock/requests/pending`, `GET /stock/requests/responded`, `PATCH /stock/requests/:requestId` | Review and respond to requests |
| `GET /inventory/requests`, `POST /inventory/requests` | List and submit outgoing requests |
| `GET /inventory/vendors` | List directly managed accounts |

## Tests and builds

Run these commands from the repository root. Backend tests exercise controllers and services through Supertest with mocked database calls. Frontend tests use React Testing Library to cover key user journeys.

```sh
npm --prefix backend run lint
npm --prefix backend run type-check
npm --prefix backend test -- --runInBand
npm --prefix backend run build

npm --prefix frontend run lint
npm --prefix frontend run type-check
npm --prefix frontend test -- --watchAll=false
npm --prefix frontend run build
```

Build outputs are written to `backend/dist/` and `frontend/build/`. GitHub Actions runs the relevant checks when code changes. For a local browser session, use the development server from step 5.

## Deployment on Vercel

Create two Vercel projects from the repository, using `backend/` and `frontend/` as their respective root directories.

- Configure the backend project's production MongoDB URI, signing key, trusted frontend origin, and mail variables. Use a separate database user with appropriate permissions.
- Set `CLIENT_ORIGIN` to the exact deployed frontend URL.
- The production frontend forwards `/api` to the backend hostname configured in [frontend/vercel.json](frontend/vercel.json). Update the rewrite if you use another API domain.
- Deploy the backend first, verify its `/health` response, then deploy the frontend.

See [backend setup](backend/readme.md) for deployment security considerations and [frontend setup](frontend/README.md) for the browser configuration.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| MongoDB refuses connections | Start your local MongoDB service, or verify your Atlas URI and network access. |
| Sign-in fails or the app returns to the login page | Verify the backend is running, the first account exists, and both local URLs use `localhost`. |
| Verification email fails | Confirm the Gmail address, app password, and internet connection. |
| bcrypt native module fails after changing Node.js | Reinstall the backend dependencies with `npm ci` using the recommended Node.js version. |
| Vercel function returns a startup error | Check runtime logs, database configuration, and the production signing key length. Redeploy after updating environment settings. |

## Additional documentation

- [Development workflow and permission rules](WORKFLOW.md)
- [Backend configuration and development](backend/readme.md)
- [Frontend configuration and development](frontend/README.md)
- [Repository contributor guidelines](AGENTS.md)

## Frontend analytics and search

1. Enable Web Analytics and Speed Insights in the frontend Vercel project before deploying. Production builds load both scripts through Vercel.
2. In Google Search Console, add the URL-prefix property `https://deep-inventory.vercel.app/` and choose HTML tag verification.
3. For HTML tag verification, set `GOOGLE_SITE_VERIFICATION` in Vercel's Production environment to the tag's `content` value only. Skip this variable if using the verification file in `frontend/public/`.
4. Deploy with `npm run build` from `frontend/`. The postbuild script inserts the tag into the homepage when the variable is set.
5. Verify ownership and submit `sitemap.xml`. The public homepage includes Features, About, and FAQ sections. Sign-in, recovery, and authenticated pages stay out of the sitemap.

If you change domains, update the URLs in `frontend/public/index.html`, `robots.txt`, and `sitemap.xml` together.

When adding a React route, update the page titles in `frontend/src/App.tsx` and the rewrite in `frontend/vercel.json`. Keep private pages in the noindex header rule. Unknown paths should return HTTP 404 with `frontend/public/404.html`.
