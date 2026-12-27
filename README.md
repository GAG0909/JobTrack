# JobTrack

JobTrack is a full-stack MERN job application tracking system built for the Frigga Cloud Labs technical hiring assessment. It helps users record applications, track statuses and interviews, search and filter opportunities, view dashboard metrics, and manage their profile through a responsive React interface backed by an Express and MongoDB API.

**Repository:** [GAG0909/JobTrack](https://github.com/GAG0909/JobTrack)

## Key Features

- Registration and login with JWT authentication
- Protected application, dashboard, interview, and profile routes
- Create, read, update, and delete job applications
- Search, status filtering, sorting, and paginated application lists
- Dashboard totals and application-status visualization
- Interview scheduling and interview-focused views
- User profile view
- Responsive desktop and mobile layouts
- Backend validation and centralized API error responses
- Helmet security headers, authentication checks, and login rate limiting

## Technology Stack

### Frontend

- React 19
- React Router
- Vite 8
- Tailwind CSS 4
- Axios
- Recharts
- Lucide React
- Oxlint

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- bcryptjs
- Helmet
- CORS
- express-rate-limit

### Testing

- Node.js built-in test runner
- Fetch-based backend HTTP tests
- Frontend timezone and date utility tests

## System Architecture

The frontend communicates with the REST API over HTTP. Protected routes require a bearer JWT, and the backend associates applications and dashboard data with the authenticated user.

```text
Browser / React SPA
        |
        | Axios (VITE_API_URL)
        v
Express REST API
        |
        | Mongoose
        v
      MongoDB
```

### Folder Structure

```text
JobTrack/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/     # Layout, routes, forms, charts, and UI components
│   │   ├── context/        # Authentication context and hooks
│   │   ├── pages/          # Dashboard, applications, interviews, auth, and profile
│   │   ├── services/       # Axios API client
│   │   └── utils/          # API errors, options, and date utilities
│   ├── test/               # Frontend date tests
│   ├── .env.example
│   └── package.json
├── screenshots/
├── server/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── test/               # Backend security and regression tests
│   ├── .env.example
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (a current LTS release is recommended)
- npm
- MongoDB, either local or reachable through a MongoDB connection URI
- A modern browser

## Installation and Local Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/GAG0909/JobTrack.git
   cd JobTrack
   ```

2. Install backend dependencies:

   ```bash
   npm install --prefix server
   ```

3. Install frontend dependencies:

   ```bash
   npm install --prefix client
   ```

4. Create local environment files from the examples:

   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

   On Windows Command Prompt, use `copy server\.env.example server\.env` and `copy client\.env.example client\.env`.

5. Update `server/.env` and `client/.env` with your local values as described below.

## Environment Variable Configuration

### Backend: `server/.env`

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/jobtrack
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

- `PORT`: backend listening port.
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: strong, locally generated secret used to sign and verify JWTs. Never commit the real value.
- `CLIENT_URL`: permitted frontend origin used by CORS.

### Frontend: `client/.env`

```dotenv
VITE_API_URL=http://localhost:5000/api
```

- `VITE_API_URL`: base URL for the backend REST API.

## Running the Application

Start MongoDB and ensure `MONGO_URI` is reachable.

### Backend

From the repository root:

```bash
npm run dev --prefix server
```

The API runs at `http://localhost:5000` by default.

For a non-development start:

```bash
npm start --prefix server
```

### Frontend

From the repository root:

```bash
npm run dev --prefix client
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## REST API Endpoints

### Health

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | None | API status and MongoDB connection state |

### Authentication

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | None | Register a user |
| `POST` | `/api/auth/login` | None | Authenticate a user and return a JWT |
| `GET` | `/api/auth/profile` | Bearer JWT | Get the authenticated user's profile |

### Applications

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/applications` | Bearer JWT | List/search/filter/sort/paginate applications |
| `POST` | `/api/applications` | Bearer JWT | Create an application |
| `GET` | `/api/applications/:id` | Bearer JWT | Get an application owned by the authenticated user |
| `PUT` | `/api/applications/:id` | Bearer JWT | Update an application owned by the authenticated user |
| `DELETE` | `/api/applications/:id` | Bearer JWT | Delete an application owned by the authenticated user |

The applications list accepts query parameters including `q`, `status`, `sortBy`, `order`, `page`, and `limit`.

### Dashboard

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Bearer JWT | Get dashboard totals, status counts, and upcoming interview count |

Example:

```text
GET /api/applications?q=engineer&status=Interview&sortBy=applicationDate&order=desc&page=1&limit=20
```

## Application Screenshots

### Login

![JobTrack login page](screenshots/login.png)

### Dashboard

![JobTrack dashboard](screenshots/dashboard.png)

### Applications

![JobTrack applications](screenshots/applications.png)

### Add Application

![JobTrack add application form](screenshots/add-application.png)

### Interviews

![JobTrack interviews](screenshots/interviews.png)

### Mobile View

![JobTrack mobile responsiveness](screenshots/mobile-view.png)

### Code0 Backend and Testing Evidence

![Code0 backend development](screenshots/codezero-backend.png)

![Backend test results](screenshots/backend-tests.png)

### Code0 Frontend Evidence

![Code0 frontend development](screenshots/codezero-frontend.png)

![Frontend date test results](screenshots/frontend-tests.png)

## Testing and Validation

### Backend automated tests

From the repository root:

```bash
npm test --prefix server
```

**Verified result:** 8 passed, 0 failed.

The suite covers security headers, login throttling, JWT algorithm/user claim validation, profile response behavior, password model limits, application date and URL validation, application ID validation, malformed JSON, and not-found responses.

### Frontend date tests

From `client/`:

```bash
node --test test/date.test.js
```

**Verified result:** 3 passed, 0 failed.

These tests cover date-only ISO values, formatting consistency across UTC, Asia/Kolkata, and America/Los_Angeles, and local calendar-date keys.

### Frontend lint

From the repository root:

```bash
npm run lint --prefix client
```

**Verified result:** zero warnings and zero errors.

### Production build

From the repository root:

```bash
npm run build --prefix client
```

**Verified result:** production build successful. The Vite chunk size warning was resolved through frontend bundling improvements.

### Manual Validation

Manual testing was performed for registration, login, application create/read/update/delete operations, search, filtering, sorting, dashboard metrics, interviews, profile, logout, protected-route behavior, data persistence, and mobile responsiveness. This README does not claim deployment or testing that was not performed.

## Code0 Usage Documentation

Code0 was used as a development-assistance tool across the repository's backend and frontend improvement plans. The activities below distinguish Code0's assistance from independent verification.

### 1. Backend Authentication and Security Hardening

- **What Code0 was used for:** Review and improvement planning for authentication and security protections while preserving existing API response formats.
- **How Code0 helped:** It focused review on security headers, JWT handling, protected routes, and authentication-adjacent behavior, and helped identify concrete files and tests for the hardening work.
- **Changes implemented:** Helmet was applied, JWT verification was restricted to HS256 and required a valid user ID claim, account existence was checked for authenticated tokens, login rate limiting was added, and backend startup/configuration checks were tightened.
- **Independent verification performed:** The backend security suite was run independently, and HTTP/JWT behavior was checked through the regression tests.
- **Final outcome:** Authentication and security hardening were completed and covered by the backend regression suite.

### 2. Backend Input Validation and Error Handling

- **What Code0 was used for:** Review and improvement planning for request validation and consistent error responses.
- **How Code0 helped:** It helped identify weak input boundaries and malformed-request scenarios and guided focused validation and error-envelope improvements.
- **Changes implemented:** Application inputs, dates, URLs, identifiers, pagination/sorting parameters, status and job-type values, and JSON request handling received validation or centralized error handling; unsupported fields and malformed data produce consistent responses.
- **Independent verification performed:** Backend tests were run independently, including invalid dates/URLs, application IDs, malformed JSON, not-found routes, and other validation behavior.
- **Final outcome:** Invalid and malformed backend requests are handled with controlled status codes and message envelopes rather than unhandled failures.

### 3. Backend Automated Regression Test Implementation

- **What Code0 was used for:** Designing and implementing focused Node test-runner regression coverage for completed backend hardening.
- **How Code0 helped:** It helped translate security and validation requirements into executable HTTP and controller/model test cases, including edge cases and dependency-mocking needs.
- **Changes implemented:** Automated tests in `server/test/security.test.js` cover security headers, rate limiting, JWT validation, profile behavior, password limits, application validation, malformed JSON, and routing errors.
- **Independent verification performed:** The repository backend test command was executed separately from Code0-assisted editing.
- **Final outcome:** **8 backend tests passed and 0 failed**.

### 4. Frontend Quality, Timezone, Accessibility and Performance Improvements

- **What Code0 was used for:** Review and focused improvements to React lint quality, date-only timezone behavior, usability, accessibility, mobile behavior, and frontend bundle splitting.
- **How Code0 helped:** It helped identify lint findings, timezone-sensitive date handling, accessibility and route/usability concerns, and bundle-size opportunities.
- **Changes implemented:** Frontend quality issues were addressed, date-only values use calendar-date-safe utilities, usability/accessibility behavior was reviewed and improved, routes and lazy loading were preserved appropriately, and the dashboard chart/bundling setup was adjusted so the Vite chunk warning was resolved.
- **Independent verification performed:** Frontend lint, production build, and date tests were run independently.
- **Final outcome:** Frontend lint has zero warnings and errors, the production build succeeds, the Vite chunk size warning is resolved, and **3 frontend date tests pass with 0 failures**.

## Known Limitations and Future Improvements

- JWT and user data are stored in `localStorage`, which is convenient for this application but is exposed to XSS relative to HttpOnly-cookie authentication. A future version should evaluate secure-cookie or other hardened session-storage approaches.
- Login rate limiting is process-local/in-memory (`express-rate-limit` defaults). Limits reset when the process restarts and are not shared across multiple server instances; a production deployment would benefit from a shared/distributed store.
- Recharts is sizable: the chart-related chunk remains sizable even though the Vite chunk size warning has been resolved. Further route-level or chart-loading optimization and bundle analysis could reduce initial loading further.
- This project has no claim of production deployment, infrastructure setup, CI/CD, or hosted-service validation.
- Deployment hardening, HTTPS/TLS configuration, centralized observability, automated end-to-end browser coverage, and a shared production-grade rate-limit store are suitable future improvements.
- The frontend test setup currently documents the focused date test run; broader component and end-to-end suites could be added.

## Author

**Gagan**
