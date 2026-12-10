# React + Vite

## Accounts

The backend requires PostgreSQL and a stable `JWT_SECRET`. Configure both in
`backend/.env` using `backend/.env.example`, then restart the backend. On startup,
the backend updates the older users table to support password-based accounts.
Existing users without a password cannot sign in; password recovery is not yet
available.

To run the backend authentication integration test, set `TEST_DATABASE_URL`
to a PostgreSQL connection that permits creating schemas, then run `npm test`
in `backend`. The test rolls back its temporary schema.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
