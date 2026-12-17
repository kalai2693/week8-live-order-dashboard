
# Live Order & Incident Operations Dashboard

## Project Overview

A React + JavaScript dashboard for managing logistics orders and monitoring backend services.

## Technology Stack

- React
- Vite
- JavaScript
- CSS Modules
- Axios
- Redux Toolkit
- Node.js
- Express
- Vitest and React Testing Library

## Features Implemented

- Reusable Header, Card, Badge and Footer components.
- Order Triage Tracker with filters and validation.
- Custom hooks: useFetch, useLocalStorage and useDebounce.
- API requests with Axios interceptors.
- Redux Toolkit order state management.
- Order creation and status updates.
- Optimistic updates with rollback.
- Backend health check.
- Server-side order search and pagination.
- Error Boundary.
- React Portal Modal.
- Virtualized list displaying 5,000 sample orders.
- API contract documentation.

## Project Setup

### Frontend

Install dependencies:

npm install

Start frontend:

npm run dev

Frontend URL:

http://localhost:5173

### Backend

Open a terminal in the server folder:

cd server

Install dependencies:

npm install

Start backend:

npm start

Backend URL:

http://localhost:5000

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | Health check |
| GET | /api/orders | List and search orders |
| GET | /api/orders/:id | Get one order |
| POST | /api/orders | Create an order |
| PUT | /api/orders/:id | Update an order |
| DELETE | /api/orders/:id | Delete an order |

## Environment Configuration

- .env.development: Development API configuration.
- .env.production: Production API URL placeholder.
- .env.example: Environment template.

Do not commit secrets or credentials.

## Documentation

See docs/api-contract.md for API details.

## Current Limitations

Authentication, JWT refresh, file uploads, WebSocket updates, retry handling, MSW integration tests and full production deployment remain to be implemented and verified.
