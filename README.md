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

## Deploy the backend separately on Render

On the backend Render Web Service, choose Node, leave Root Directory blank if your repository starts at this folder, use `npm install` for Build Command and `npm start` for Start Command. Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and a random `BACKEND_PROXY_KEY` as Render environment variables. Give the frontend the same proxy key and set its `BACKEND_URL` to this service's HTTPS URL. The backend serves JSON only.

## Backend for a static frontend

Deploy the Node backend as a Render Web Service. Use `npm install` as the Build Command and `npm start` as the Start Command. Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `FRONTEND_ORIGIN=https://theatives.com` in Render, then copy this service's HTTPS onrender.com URL to the static frontend settings. Use the exact browser origin with no trailing slash. The static deployment uses a bearer session token. Combined and Node-proxied deployments use the HTTP-only session cookie.
