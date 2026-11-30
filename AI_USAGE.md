# AI Usage and Verification

## 1. AI Tools Used

ChatGPT was used as an AI development assistant during the implementation of this Warehouse Management System assessment.

AI assistance was used for planning, implementation guidance, code generation and review, debugging, test development, configuration, deployment guidance, and documentation.

I remained responsible for reviewing, integrating, running, and validating the submitted implementation.

## 2. Areas Where AI Assistance Was Used

### Requirements and architecture

AI assistance was used to break down the assessment brief into implementation checkpoints and to reason about:

- Frontend and backend responsibilities.
- Database entities and relationships.
- Role-based access control.
- Pallet loading and unloading workflows.
- Dashboard and historical occupancy design.
- Error handling and data-integrity requirements.

### Backend implementation

AI assistance supported the development of Django and Django REST Framework components, including:

- Custom user and role models.
- API serializers, views, and permissions.
- JWT authentication.
- Warehouse location and pallet operations.
- Transactional load and unload workflows.
- Dashboard statistics and occupancy history.
- Daily occupancy snapshot updates.
- Reproducible demo-data seeding.
- Evaluation and environment configuration.
- PostgreSQL support and production settings.

### Frontend implementation

AI assistance supported the React and TypeScript implementation, including:

- Authentication context and protected routes.
- Role-aware navigation.
- Warehouse grid and pallet inspection.
- Load and unload dialogs.
- Dashboard and occupancy chart.
- Shuttle information.
- User administration.
- Responsive styling and API integration.

### Testing and debugging

AI assistance was used to develop and debug Playwright end-to-end tests, API verification scripts, and local evaluator-style setup procedures.

It also helped investigate configuration and runtime issues involving environment variables, API communication, CORS, and test selectors.

### Deployment and documentation

AI assistance supported:

- PostgreSQL configuration for hosted deployment.
- Production Django settings.
- Render and Vercel deployment configuration.
- Environment-variable and CORS configuration.
- Production smoke-test planning.
- README, DESIGN, and AI usage documentation.

## 3. Verification Performed

AI-generated suggestions and code were not treated as verified merely because they appeared plausible. The implementation was checked through local automated tests, direct API requests, manual workflows, and production verification.

### Backend checks

- Applied Django database migrations.
- Ran Django system checks.
- Checked for uncommitted model changes using `makemigrations --check --dry-run`.
- Seeded a fresh local evaluation database.
- Started the backend using the required evaluator-style command.
- Verified the unauthenticated health endpoint.
- Tested JWT authentication for the three roles.
- Exercised protected API endpoints directly to verify role permissions.
- Verified both local SQLite and hosted PostgreSQL configuration.

### Frontend and integration checks

- Started the frontend using evaluator-style host, port, and API environment variables.
- Logged in using Admin, Auditor, and Technician accounts.
- Verified role-specific navigation and page access.
- Tested the warehouse map and pallet inspection.
- Tested valid load and unload operations.
- Tested duplicate pallet and occupied-destination rejection.
- Verified that the unloaded pallet was removed from active stock while its record was retained.
- Checked that warehouse occupancy returned to its original value after the test workflow.

### Automated tests

Playwright end-to-end tests were executed against the running local frontend and backend.

The suite covers authentication, role-specific navigation, dashboard access, warehouse operations, user administration, and responsive layouts.

The complete suite passed during the local integration verification checkpoint.

The Playwright JSON report was generated at:

` .test-results/playwright-report.json `

### Production verification

The application was deployed using:

- **Vercel:** React frontend.
- **Render:** Django REST Framework API.
- **Neon:** Managed PostgreSQL database.

The production application was tested using the hosted Admin, Auditor, and Technician accounts.

The production smoke test included:

- Verification of the hosted API health endpoint.
- Successful authentication for all three roles.
- Loading a test pallet through the deployed frontend.
- Verifying the warehouse map and dashboard occupancy updates.
- Unloading the test pallet and confirming that the location returned to FREE.
- Confirming that the test pallet was removed from active stock while its historical record was retained.
- Restarting the Render service and verifying that warehouse data remained available.
- Confirming that the warehouse returned to its original occupancy baseline.

The production smoke test completed successfully.

## 4. Concrete Debugging and Corrections

Several issues were identified and corrected during development and verification.

### Playwright selector ambiguity

Some Playwright locators matched multiple elements because labels and displayed text were not unique.

The selectors were refined using exact label matching and assertions against the actual selected form-control value. For role dropdowns, checking the selected value with `toHaveValue()` was more reliable than checking the entire table row's text.

### CORS configuration

When the frontend was started on a different local port, the browser blocked API requests because the frontend origin was not included in the backend's allowed CORS origins.

The development CORS configuration was updated to allow the actual local frontend origin rather than enabling unrestricted cross-origin access.

During deployment, the Render hostname was also added to Django's allowed hosts after an initial deployment failed because of a missing allowed-host configuration.

### Evaluation environment compatibility

The frontend configuration was checked against the evaluator-provided host, port, and API base URL variables. The backend was also tested with a separate SQLite evaluation database and seeded demo accounts.

These checks helped distinguish application errors from environment and configuration issues.

### Production database and deployment configuration

The backend was extended to support PostgreSQL through `DATABASE_URL` while retaining SQLite support through `SQLITE_PATH` for local evaluation.

Production environment variables were configured separately from local development settings. The frontend was configured to communicate with the hosted API, and the backend CORS configuration was restricted to the deployed frontend origin.

## 5. Candidate Review and Ownership

I reviewed the implementation throughout the checkpoint-based development process and executed the relevant commands and workflows locally and in production.

I am responsible for the final submitted code, its correctness, its documentation, and my ability to explain the architecture, data model, authentication, authorization, database constraints, operational workflows, deployment decisions, and testing approach.

AI assistance does not replace my responsibility for understanding and validating the application.

## 6. Known Limitations and Remaining Work

The following limitations remain in the submitted implementation:

- Physical shuttle integration and movement simulation are intentionally excluded.
- The application uses periodic polling rather than WebSockets.
- Historical dashboard data uses reproducible sample history and daily snapshots rather than a complete event-sourcing or audit-history implementation.
- The authentication implementation uses browser session storage for JWT tokens and would need further hardening for a production environment.
- The hosted Render free service can sleep after inactivity, resulting in cold starts.
- The implementation has not been subjected to extensive production load, concurrency, or security testing.

The frontend, backend, and database have been deployed and the production smoke test has been completed successfully. Further production hardening would be appropriate for a real warehouse deployment.

This document describes the actual development workflow, AI assistance, and verification performed.