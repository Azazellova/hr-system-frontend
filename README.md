# HR System — Frontend

React + Vite frontend for the HR microservices project.

## Stack

- React 19 + Vite
- React Router
- Ant Design 5
- Axios
- TanStack Query
- Manrope
- Solar Icons (`@iconify-json/solar`)

## Run locally

1. Start the backend microservices and API Gateway. The Gateway must be available at `http://localhost:8080`.
2. In this directory run:

```bash
npm install
npm run dev
```

3. Open `http://localhost:5173`.

Vite proxies `/auth`, `/employees`, `/departments`, `/positions`, `/hr` and `/api` to the Gateway. For a deployed frontend, set `VITE_API_URL` to the public Gateway URL and configure CORS or serve the frontend through the same origin.

## API architecture

```text
src/api/
  client/httpClient.js       Axios transport, session headers, error handling
  endpoints/*.api.js         REST endpoint modules
  cache/queryClient.js       TanStack Query cache configuration
  cache/queryKeys.js         Centralized cache keys
```

The current backend uses `X-Employee-Id` and `X-Session-Id` headers, not a Bearer token. The transport client reads the session created by `/auth/login` from `sessionStorage` and attaches those headers to protected requests.

## Implemented screens

- Login
- Employee dashboard, profile, requests and documents
- HR dashboard, request processing, employee registry/editing and organization overview
- Manager approval screen placeholder
- Resume submission form placeholder

## Backend integration gaps

The frontend reflects the API that exists in this repository. Three requested flows need backend work before they can be fully operational:

1. **Manager role and approval stage.** Auth Service currently supports only role IDs `1` (HR) and `2` (employee). `SessionAuthFilter` rejects other roles. There is no manager-specific approval endpoint or request status for an intermediate manager decision. The manager screen is therefore a placeholder until these contracts are implemented.
2. **Resume submission.** There is no public endpoint for uploading a resume. The login screen contains the intended UI and explains that submission is not yet connected.
3. **HR approval vs manager approval.** Existing `/hr/requests/{id}/approve` and `/reject` endpoints are HR operations. They cannot safely be reused for a manager without changing server-side authorization and the workflow.

## Notes

- HR role ID: `1`.
- Employee role ID: `2`.
- The API Gateway is the only base URL used by the frontend.
- No mock API data is silently substituted when backend requests fail.
