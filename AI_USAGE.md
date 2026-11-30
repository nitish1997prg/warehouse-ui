# AI Usage and Verification

## 1. AI Tools Used

ChatGPT was used as an AI development assistant during the implementation of this Warehouse Management System assessment.

AI assistance was used for planning, implementation guidance, code generation and review, debugging, test development, configuration, and documentation.

The candidate remained responsible for reviewing, integrating, running, and validating the submitted implementation.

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
- Reproducible demo-data seeding.
- Evaluation and environment configuration.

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

### Documentation

AI assistance was used to prepare and refine project documentation, including setup instructions, design explanations, and this AI usage declaration.

## 3. Verification Performed

AI-generated suggestions and code were not treated as verified merely because they appeared plausible.

The implementation was checked through the following activities:

### Backend checks

- Applied Django database migrations.
- Ran Django system checks.
- Checked for uncommitted model changes using `makemigrations --check --dry-run`.
- Seeded a fresh local evaluation database.
- Started the backend using the required evaluator-style command.
- Verified the unauthenticated health endpoint.
- Tested JWT authentication for the three roles.
- Exercised protected API endpoints directly to verify role permissions.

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

## 4. Concrete Debugging and Corrections

Several issues were identified and corrected during development and verification.

### Playwright selector ambiguity

Some Playwright locators matched multiple elements because labels and displayed text were not unique.

The selectors were refined using exact label matching and assertions against the actual selected form-control value. For role dropdowns, checking the selected value with `toHaveValue()` was more reliable than checking the entire table row's text.

### CORS configuration

When the frontend was started on a different local port, the browser blocked API requests because the frontend origin was not included in the backend's allowed CORS origins.

The development CORS configuration was updated to allow the actual local frontend origin rather than enabling unrestricted cross-origin access.

### Evaluation environment compatibility

The frontend configuration was checked against the evaluator-provided host, port, and API base URL variables. The backend was also tested with a separate SQLite evaluation database and seeded demo accounts.

These checks helped distinguish application errors from environment and configuration issues.

## 5. Candidate Review and Ownership

The candidate reviewed the implementation throughout the checkpoint-based development process and executed the relevant commands and workflows locally.

The candidate is responsible for the final submitted code, its correctness, its documentation, and the ability to explain the architecture, data model, authentication, authorization, database constraints, operational workflows, and testing decisions.

AI assistance does not replace the candidate's responsibility for understanding and validating the application.

## 6. Known Limitations and Remaining Work

At the time this document was prepared:

- Physical shuttle integration and movement simulation were intentionally excluded.
- Local evaluation uses SQLite; hosted deployment must use persistent relational storage.
- The application uses periodic polling rather than WebSockets.
- The authentication implementation uses browser session storage for JWT tokens and would need further hardening for a production environment.
- Hosted deployment and its final URLs must be verified separately before submission.

This document describes the actual development workflow and verification performed; it does not claim that uncompleted deployment or production-hardening work has been completed.