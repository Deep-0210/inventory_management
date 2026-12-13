# Inventory Management

A TypeScript application for managing vendor catalogs and tracking stock requests across a three-tier vendor hierarchy. The React frontend uses Redux Toolkit and React Router. The Express API uses MongoDB through Mongoose.

[Portfolio](https://deeppatel-dev.vercel.app/projects)

## What you can do

- **Super vendors and admin vendors** manage their own catalogs, create and manage child vendor accounts, and answer incoming requests.
- **Vendors with a parent account** browse the parent's catalog and track their own requests.
- **All users** can update their profile and recover their password with an emailed code.

Stock requests record the item, quantity, and unit price at submission. Request decisions change the request status. Inventory quantities are managed through the catalog.

## Run locally

Install a current Node.js 24 LTS release. Set the MongoDB connection in `backend/.env` to your Atlas cluster or local MongoDB server.

```sh
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run dev
```

In another terminal, run `npm --prefix frontend start`. The frontend listens on port 3000. The API uses port 3005 and serves Swagger UI at `http://localhost:3005/api-docs`.

An empty database needs an initial vendor account before anyone can sign in. Existing administrators can invite additional users. See [backend setup](backend/readme.md) and [frontend setup](frontend/README.md) for configuration.

## Verify changes

Run `npm run lint`, `npm run type-check`, and `npm run build` in each package. From the repository root, run the backend and frontend suites as follows.

```sh
npm --prefix backend test
npm --prefix frontend test -- --watchAll=false
```

See [development workflow](WORKFLOW.md) for request flow, roles, and testing boundaries.
