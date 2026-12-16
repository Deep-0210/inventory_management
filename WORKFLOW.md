# Development Workflow

## Request lifecycle

1. The browser calls the Express API through the shared Axios client. After sign-in, the client attaches a bearer token to requests.
2. Express routes validate the token and pass the authenticated email to the controller. Services validate the request, look up the current account and role, and apply ownership conditions to MongoDB queries.
3. Catalog and vendor data returned by the API use explicit projection fields. The frontend renders records through shared typed tables.

## Vendor permissions

| Action | Vendor | Admin vendor | Super vendor |
| --- | --- | --- | --- |
| Edit own profile | Yes | Yes | Yes |
| Browse parent catalog and request stock | With a parent | With a parent | With a parent |
| Manage own catalog or answer assigned stock requests | — | Yes | Yes |
| Invite child accounts | — | Vendor or admin vendor | Any supported role |
| Edit a direct child account | — | Up to own role | Any supported role |
| Remove accounts | — | Direct child accounts up to own role | Direct child accounts of any supported role |

Edit operations keep account email addresses and the actor's own role fixed. The API checks permissions even when the frontend hides an action.

## Key workflows

- **Vendor invitation.** An authorized vendor selects the recipient and role, then requests a verification code. The API binds the code to the issuer, recipient, and role. Creating the account leaves the issuer signed in.
- **Password recovery.** The user requests a code, verifies it, and submits a replacement password. The final request consumes the valid code. Request a new one if verification is interrupted.
- **Stock request.** The requester selects a parent catalog item and enters a quantity. The API validates the item and saves a pending request with the catalog's details. The parent can accept or reject it once. Request history is available to the participants.

## Verification

Run lint, TypeScript, tests, and production builds in each package. The API route tests use Supertest with mocked database operations. When changing database behavior, verify the affected workflow against an isolated MongoDB database. To verify invitation and recovery email delivery end to end, configure an SMTP account for the test environment.
