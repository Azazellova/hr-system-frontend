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

Vite proxies `/auth`, `/employees`, `/departments`, `/positions`, `/hr`, `/api` and `/public` to the Gateway. For a deployed frontend, set `VITE_API_URL` to the public Gateway URL and configure CORS or serve the frontend through the same origin.

## API architecture

```text
src/api/
  client/httpClient.js       Axios transport, session headers, error handling
  endpoints/*.api.js         REST endpoint modules
  cache/queryClient.js       TanStack Query cache configuration
  cache/queryKeys.js         Centralized cache keys
```

The frontend uses `X-Employee-Id` and `X-Session-Id` headers. The transport client reads the session created by `/auth/login` from `sessionStorage` and attaches those headers to protected requests.

## Implemented screens and interactions

- Login and candidate application form. The candidate enters their name, email, phone and desired position; the frontend generates an application PDF from these fields. A personal CV file and free-form “about me” text are not requested.
- Employee dashboard, profile, requests and documents.
- HR dashboard, request processing, employee registry/editing and organization structure.
- Manager approval screen.
- Profile displays an approved vacation or sick-leave period with its end date. The work status is shown as “Не работает” during approved absence and after dismissal.
- Employee and HR request lists open request details, including the applicant and available decision information.
- Documents open their full details on click.
- Organization structure is displayed as an expandable tree of departments and positions.

## Important integration note

All changes in this delivery are limited to the `frontend/` directory. Backend services, API contracts and database schemas have not been changed. The candidate form uses the existing `POST /public/resumes` endpoint and sends a generated PDF containing the submitted application fields because the current endpoint requires a `file` multipart field. No user-provided resume is uploaded.

No mock API data is silently substituted when backend requests fail.
