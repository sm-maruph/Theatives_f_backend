# Finance backend

`server.mjs` starts the loopback JSON server. Requests flow through `routes/api.mjs` to the controllers and Supabase models.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/admin/api/login` | Checks an active admin's email and password and sets an HTTP-only session cookie |
| GET | `/admin/api/session` | Checks the session |
| POST | `/admin/api/logout` | Ends the session and expires its cookie |
| GET | `/admin/api/finance` | Returns the signed-in admin's finance records and revision |
| PUT | `/admin/api/finance` | Saves the four record collections with a matching revision |

The database stores salted scrypt password hashes and one revisioned finance book per admin. Supabase client roles have no access to either table. The server uses the secret key for its Data API requests. See the [workspace setup](../README.md).

## Run the API by itself

Use Node.js 22 or newer. From `backend`, run `npm start` or `npm run dev` for watch mode. The API listens on `127.0.0.1:5174` by default. To run both the frontend and API together, use the workspace root's `npm run dev` command instead.
