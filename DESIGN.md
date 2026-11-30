# Warehouse Management System — Design

## 1. Project Overview

The Warehouse Management System (WMS) is a full-stack application for monitoring warehouse occupancy, inspecting pallet placement, managing pallet loading and unloading operations, and administering user access.

The warehouse consists of a 5×5 grid with 25 locations. A1 is reserved as the transfer point, while the remaining 24 locations are used for pallet storage. Each storage location can contain at most one active pallet.

The application has three user roles:

- **Admin:** Full access to warehouse operations, dashboards, shuttle information, and user administration.
- **Auditor:** Read-only access to warehouse information and the occupancy dashboard.
- **Technician:** Access to warehouse information and pallet loading/unloading operations.

## 2. Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- CSS
- Playwright for end-to-end testing

### Backend

- Python
- Django
- Django REST Framework
- Django REST Framework SimpleJWT for authentication
- SQLite for local development and evaluation
- PostgreSQL (Neon) for hosted production data
- Gunicorn as the production WSGI server

The frontend communicates with the backend through REST APIs. The API base URL is configurable through environment variables, allowing the same frontend code to run against different backend environments.

## 3. Architecture

The application follows a frontend/backend separation.

### Frontend responsibilities

The React application is responsible for:

- User authentication and navigation.
- Displaying the warehouse grid and pallet information.
- Providing load and unload dialogs.
- Displaying current warehouse statistics and historical occupancy.
- Showing shuttle information.
- Providing administrative user-management screens.
- Reflecting user permissions in the interface.

Protected routes and role-aware navigation prevent users from accessing screens outside their responsibilities.

### Backend responsibilities

The Django REST Framework application is responsible for:

- Authentication and user management.
- Role-based authorization.
- Warehouse location and pallet management.
- Load and unload business logic.
- Shuttle information.
- Dashboard statistics and historical occupancy.
- Data validation and persistence.

### Deployment architecture

The application is deployed using three separate services:

- **Vercel:** Hosts the React + TypeScript frontend as a static application.
- **Render:** Hosts the Django REST Framework API, served using Gunicorn.
- **Neon:** Provides the managed PostgreSQL database for persistent production data.

The frontend communicates with the backend over HTTPS. The backend connects to PostgreSQL using the `DATABASE_URL` environment variable.

Local development and evaluation use SQLite through `SQLITE_PATH`, while production uses Neon PostgreSQL.

The database is hosted independently of the Render application filesystem, ensuring that application data persists across service restarts and deployments.

Authorization and validation are enforced by the backend. Frontend visibility restrictions are not treated as a security boundary.

## 4. Data Model

The main application entities are:

### User

Extends Django's `AbstractUser` and includes a role:

- ADMIN
- AUDITOR
- TECHNICIAN

User administration supports account creation, role changes, password resets, and account deactivation/reactivation.

### Location

Represents a position in the warehouse grid.

Important attributes include:

- Location code (A1–E5).
- Location identity and associated pallet information.

A1 is the transfer point and is not available as a storage destination. The other 24 locations can each hold one active pallet.

### Pallet

Represents a pallet managed by the warehouse.

Important attributes include:

- Pallet number.
- Barcode.
- Product name.
- Quantity.
- Location.
- Status.
- Unload timestamp.

Pallet status is either ACTIVE or UNLOADED. An active pallet belongs to a storage location. When unloaded, it is removed from active warehouse stock, its location is cleared, and its historical record is retained.

### Shuttle

Stores the shuttle identifier, status, and battery percentage.

The shuttle page is read-only. Its information is sourced from the database rather than simulated by the frontend.

### OccupancySnapshot

Stores a daily warehouse occupancy value.

Each date has one snapshot containing the number of occupied storage locations. Free capacity is derived from the total storage capacity of 24.

## 5. Important Workflows

### 5.1 Authentication

Users authenticate through the JWT token endpoint.

The frontend stores access and refresh tokens in session storage. API requests include the access token. When an authenticated request receives an HTTP 401 response, the API client attempts a token refresh and retries the original request once.

If authentication cannot be renewed, the user must authenticate again.

### 5.2 Warehouse inspection

The warehouse page retrieves the 25 locations from the backend.

Each location is displayed with a state:

- Transfer point.
- Free.
- Occupied.

Selecting an occupied location displays its pallet information.

The warehouse page polls the backend periodically so that changes made by another user are reflected without requiring a manual refresh. The polling interval is three seconds.

### 5.3 Loading a pallet

A technician or admin opens the load dialog and enters:

- Pallet number.
- Barcode.
- Product name.
- Quantity.
- Destination location.

The backend validates the input and checks that the destination is a valid, free storage location.

The operation is executed transactionally. If validation or persistence fails, the operation is rejected and an error is returned to the frontend.

On success, the pallet is active and assigned to the destination location.

### 5.4 Unloading a pallet

A technician or admin selects an occupied location and requests an unload.

The backend updates the pallet's status to UNLOADED, clears its location, and records the unload timestamp.

The pallet is no longer included in active warehouse stock, but its database record is retained.

Load and unload operations complete immediately. Physical shuttle movement and hardware integration are outside the scope of this implementation.

### 5.5 User administration

Only admins can access user management.

An admin can create users, assign Auditor or Technician roles, change a user's role, reset their password, and deactivate or reactivate an account.

Administrative operations are also protected at the API level.

### 5.6 Shuttle information

All authenticated roles can view the shuttle identifier, status, and battery percentage.

These values are database-backed. Editing the shuttle status, simulating battery consumption, and integrating with physical hardware are not implemented.

## 6. Authorization

The backend enforces the following permissions:

| Capability | Admin | Auditor | Technician |
|---|---|---|---|
| View warehouse | Yes | Yes | Yes |
| View pallet details | Yes | Yes | Yes |
| View shuttle | Yes | Yes | Yes |
| View dashboard | Yes | Yes | No |
| Load pallet | Yes | No | Yes |
| Unload pallet | Yes | No | Yes |
| Manage users | Yes | No | No |

The UI also uses role-aware navigation and protected routes. These frontend restrictions improve usability, while the backend permissions provide the actual access control.

## 7. Validation and Data Integrity

The implementation uses validation at both the API and database levels.

Important safeguards include:

- Pallet numbers must be unique.
- Barcodes must be unique.
- Quantity must be valid.
- A1 cannot be selected as a storage destination.
- A destination must be free before a pallet can be loaded.
- An occupied location cannot hold another pallet.
- An unloaded pallet cannot remain assigned to a storage location.
- Shuttle battery percentage is constrained to its valid range.
- User role changes and account administration are restricted to admins.

The database includes uniqueness and check constraints for important warehouse invariants. Load and unload operations use database transactions, and persistence conflicts are handled and returned as API errors.

Local development and evaluation use SQLite, while the hosted application uses PostgreSQL through Neon.

Database locking behaviour differs between SQLite and PostgreSQL. In particular, SQLite does not provide the same row-level locking guarantees as PostgreSQL. The hosted environment therefore uses PostgreSQL for production warehouse operations and transactional data updates.

## 8. Dashboard and Historical Occupancy

The dashboard displays:

- Current occupied storage locations.
- Current free storage locations.
- Historical occupied and free capacity over seven days.
- Useful pallet and warehouse information.

The total storage capacity is 24, excluding A1.

Current statistics are derived from active warehouse data. The historical chart uses one occupancy snapshot per date. Free capacity is calculated as:

`Free capacity = 24 - Occupied capacity`

### Historical snapshot generation and updates

The `OccupancySnapshot` model stores the occupied-location count for each date.

The demo setup seeds reproducible historical sample data for the preceding days and creates an initial snapshot for the current date.

Additionally, the `record_daily_occupancy()` service is called as part of the successful pallet loading and unloading workflows.

After a load or unload operation, the service calculates the current occupied storage count and updates the snapshot for the current date using `update_or_create()`. This operation is performed within the same database transaction as the warehouse operation.

Consequently:

- The current day's snapshot reflects the latest recorded occupancy after a successful load or unload.
- Multiple operations on the same day update the same daily snapshot instead of creating duplicate entries.
- If a warehouse operation fails and its transaction is rolled back, its corresponding snapshot update is also rolled back.
- Historical snapshots from the demo setup remain reproducible sample data.

The chart therefore combines seeded historical observations with a current-day value that is updated by successful warehouse operations. It is not a time-weighted occupancy average or a complete event history of every warehouse change.

## 9. Polling and Data Refresh

Polling is used instead of introducing WebSockets for this small application.

- Warehouse map: approximately every 3 seconds.
- Dashboard: approximately every 15 seconds.
- Shuttle information: approximately every 15 seconds.

This keeps the implementation straightforward while allowing updates from other active sessions to appear automatically.

## 10. Testing Strategy

Playwright end-to-end tests are maintained in the UI repository.

The test suite covers:

- Authentication for the three roles.
- Role-specific navigation.
- Dashboard access and display.
- Warehouse map behaviour.
- Pallet loading and unloading.
- Duplicate pallet validation.
- User management workflows.
- Mobile layout checks.

The tests exercise the running frontend and backend rather than relying on isolated component mocks.

Additional verification included backend migrations, Django system checks, evaluator-style startup configuration, direct API authorization checks, and manual load/unload workflow testing.

### Production verification

A production smoke test was performed against the deployed Vercel frontend, Render API and Neon PostgreSQL database.

The verification included:

- Successful authentication for Admin, Auditor and Technician accounts.
- A complete pallet loading and unloading workflow.
- Verification of warehouse occupancy and dashboard updates.
- Verification that unloaded pallets were removed from active stock while their records were retained.
- Restarting the Render service and confirming that warehouse data remained available from the hosted database.

The production smoke test completed successfully.

## 11. Design Trade-offs and Limitations

The following decisions were made to keep the implementation focused on the assessment requirements:

1. **Immediate operations:** Load and unload operations complete immediately. Physical shuttle movement, hardware communication, and animation are not simulated.
2. **Polling:** Periodic REST requests were chosen instead of WebSockets because the required update frequency is modest.
3. **JWT session storage:** Tokens are held in browser session storage for this assessment implementation. This is a practical client-side approach, but it is not equivalent to a hardened production authentication design using secure, HttpOnly cookies.
4. **Historical data:** The dashboard uses reproducible sample history and daily snapshots rather than a full warehouse event-sourcing system.
5. **Database:** SQLite is used for local development and evaluation, while Neon PostgreSQL is used for hosted production data. Render's application filesystem is ephemeral, so persistent warehouse data is stored in the separately managed PostgreSQL database.
6. **Shuttle:** Shuttle data is read-only and database-backed; physical hardware integration is deferred.

The implementation prioritizes the required warehouse workflows, role enforcement, data integrity, reproducible setup, and end-to-end verification over unnecessary infrastructure or simulation.