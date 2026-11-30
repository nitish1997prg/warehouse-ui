# Warehouse Management System

A full-stack Warehouse Management System built with React, TypeScript, Django REST Framework and PostgreSQL. The application supports warehouse occupancy monitoring, pallet loading and unloading, role-based access control, shuttle information and historical occupancy reporting.

## Live Application

**Production frontend:** [https://warehouse-management-ui-fawn.vercel.app/](https://warehouse-management-ui-fawn.vercel.app/)

**Backend API:** [https://warehouse-management-api-tfqn.onrender.com](https://warehouse-management-api-tfqn.onrender.com)

**API health check:** [https://warehouse-management-api-tfqn.onrender.com/health/](https://warehouse-management-api-tfqn.onrender.com/health/)

## Source Repositories

- [Frontend — warehouse-ui](https://github.com/nitish1997prg/warehouse-ui)
- [Backend — warehouse-api](https://github.com/nitish1997prg/warehouse-api)

The backend repository contains its own setup instructions.

## Features

### Warehouse Management

- Interactive 5×5 warehouse grid representing locations A1–E5.
- A1 is reserved as the transfer point; the remaining 24 locations are storage locations.
- Visual distinction between free and occupied locations.
- Pallet details available by selecting occupied locations.
- Automatic warehouse refresh through periodic polling.

### Pallet Operations

- Load pallets with pallet number, barcode, product name, quantity and destination.
- Unload pallets from occupied locations.
- Validation for duplicate pallet identifiers and occupied destinations.
- Transactional load and unload operations.
- Unloaded pallet records are retained for historical reference.

### Role-Based Access

| Capability | Admin | Auditor | Technician |
|---|---|---|---|
| View warehouse | Yes | Yes | Yes |
| View pallet information | Yes | Yes | Yes |
| View shuttle | Yes | Yes | Yes |
| View dashboard | Yes | Yes | No |
| Load pallets | Yes | No | Yes |
| Unload pallets | Yes | No | Yes |
| Manage users | Yes | No | No |

Permissions are enforced by the backend as well as reflected in the frontend.

### Dashboard

- Current occupied and free storage counts.
- Seven-day occupancy and free-capacity chart.
- Pallet and warehouse information.
- Daily occupancy snapshots updated after successful load and unload operations.

### Shuttle Information

Displays the shuttle identifier, status and battery percentage using database-backed values.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- React Router
- CSS
- Playwright

**Backend**
- Python
- Django
- Django REST Framework
- Django REST Framework SimpleJWT
- PostgreSQL for hosted deployment
- SQLite for local development and evaluation
- Gunicorn

**Infrastructure**
- Vercel — frontend hosting
- Render — backend hosting
- Neon — managed PostgreSQL database

## Architecture

The project uses a separate frontend and backend architecture.

The React application communicates with Django REST Framework through authenticated REST API requests using JWT access tokens.

The backend handles authentication, role-based permissions, business validation, warehouse operations and database persistence.

The hosted backend connects to Neon PostgreSQL through `DATABASE_URL`. Local development and evaluation use SQLite through `SQLITE_PATH`.

## Local Development Setup

### Prerequisites

- Python: **3.12.10**
- Node.js: **v24.21.0**
- npm
- Git

### 1. Clone the repositories

```bash
git clone https://github.com/nitish1997prg/warehouse-api.git
git clone https://github.com/nitish1997prg/warehouse-ui.git
```

### 2. Backend setup

Open a terminal in `warehouse-api`.

Create and activate a Python virtual environment.

**Windows PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Copy the environment example:

```powershell
Copy-Item .env.example .env
```

Configure the local development environment in `.env`. Use a local development secret and a SQLite database path. Do not use hosted credentials in local configuration.

Apply migrations:

```powershell
python manage.py migrate
```

Create demo users and warehouse data:

```powershell
python manage.py seed_demo
```

The seed command reads the following environment variables:

- `EVAL_ADMIN_USERNAME`
- `EVAL_ADMIN_PASSWORD`
- `EVAL_AUDITOR_USERNAME`
- `EVAL_AUDITOR_PASSWORD`
- `EVAL_TECHNICIAN_USERNAME`
- `EVAL_TECHNICIAN_PASSWORD`

Provide your own local values for these variables before running the command.

Start the backend:

```powershell
python manage.py runserver 127.0.0.1:8000 --noreload
```

The API is available at:

`http://127.0.0.1:8000`

Health check:

`http://127.0.0.1:8000/health/`

For complete backend setup instructions, see the [API repository README](https://github.com/nitish1997prg/warehouse-api/blob/main/README.md).

### 3. Frontend setup

Open another terminal in `warehouse-ui`.

Install dependencies:

```bash
npm install
```

Copy the environment example:

```powershell
Copy-Item .env.example .env
```

Configure the local API URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm start
```

The application should be available at:

`http://localhost:5173`

The frontend API URL can be configured using `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL` or `API_BASE_URL`, with the Vite configuration mapping the appropriate value into the client application.

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| `DJANGO_SECRET_KEY` | Django secret key |
| `DEBUG` | Enables or disables Django debug mode |
| `SQLITE_PATH` | Local SQLite database file path |
| `DATABASE_URL` | Hosted PostgreSQL connection URL |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hostnames |
| `CORS_ALLOWED_ORIGINS` | Comma-separated permitted frontend origins |
| `EVAL_ADMIN_USERNAME` | Local evaluation Admin username |
| `EVAL_ADMIN_PASSWORD` | Local evaluation Admin password |
| `EVAL_AUDITOR_USERNAME` | Local evaluation Auditor username |
| `EVAL_AUDITOR_PASSWORD` | Local evaluation Auditor password |
| `EVAL_TECHNICIAN_USERNAME` | Local evaluation Technician username |
| `EVAL_TECHNICIAN_PASSWORD` | Local evaluation Technician password |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |
| `API_BASE_URL` | Alternative API URL configuration |
| `REACT_APP_API_BASE_URL` | Alternative API URL configuration |
| `HOST` | Development server host |
| `PORT` | Development server port |
| `UI_BASE_URL` | Playwright frontend target URL |
| `BASE_URL` | Alternative Playwright frontend target |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Playwright JSON report output path |

Use `.env.example` for reference and keep actual `.env` files and secrets out of version control.

## Demo Accounts

The hosted demonstration provides three roles:

| Role | Username |
|---|---|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Demo passwords are provided separately and are intentionally not included in this repository.

## Testing

The frontend includes Playwright end-to-end tests that exercise the running application and backend.

The tests cover:

- Authentication for Admin, Auditor and Technician.
- Role-based navigation and access.
- Dashboard rendering and mobile layout.
- Warehouse map and pallet details.
- Pallet loading and unloading.
- Duplicate pallet validation.
- User creation and account-management workflows.
- Mobile warehouse layout.

### Run the tests

Start the backend and frontend first. The Playwright configuration does not start competing application servers.

Set the evaluation credentials and target URL in the environment, then run:

```bash
npm test
```

The test suite uses Chromium.

### Test results

The complete local Playwright suite passed during integration verification.

- Command: `npm test`
- Result: All tests passed in the verified run.
- JSON report: `.test-results/playwright-report.json`

The report is generated locally and is excluded from version control.

Additional verification included Django migration checks, Django system checks, fresh SQLite evaluation setup, direct API authorization checks, production authentication, and a hosted pallet load/unload and persistence smoke test.

## Database and Historical Occupancy

SQLite is used for local development and evaluation. The hosted application uses Neon PostgreSQL through `DATABASE_URL`.

The warehouse has 24 storage positions, excluding transfer point A1.

The dashboard displays current occupancy and daily historical snapshots. Reproducible sample history is generated during demo setup. Successful pallet load and unload operations update the current day's occupancy snapshot transactionally.

Historical values represent daily recorded occupancy snapshots, not a time-weighted average or a complete audit log of all warehouse events.

## Deployment

| Component | Provider |
|---|---|
| React frontend | [Vercel](https://vercel.com/) |
| Django REST API | [Render](https://render.com/) |
| PostgreSQL database | [Neon](https://neon.com/) |

The frontend communicates with the hosted backend over HTTPS. Django connects to Neon using the `DATABASE_URL` environment variable.

The Render free service may spin down after inactivity, causing a cold start on the next request. The hosted database is managed separately by Neon, so application data does not depend on the Render service filesystem.

## Design and AI Usage

- [Design documentation](./DESIGN.md)
- [AI usage and verification declaration](./AI_USAGE.md)
- [Backend setup documentation](https://github.com/nitish1997prg/warehouse-api/blob/main/README.md)

## Known Limitations

- Physical shuttle movement and hardware integration are not implemented.
- Shuttle information is read-only.
- The frontend uses periodic polling rather than WebSockets.
- Historical occupancy uses daily snapshots and reproducible sample history rather than a complete event-sourcing implementation.
- JWT tokens are stored in browser session storage; a production-hardened authentication design would require further security work.
- The Render free service can sleep during periods of inactivity, causing cold starts.

