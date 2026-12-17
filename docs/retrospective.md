# Week 8 – Project Retrospective

## Project
Live Order & Incident Operations Dashboard

## What I Learned
- Building reusable React components using props and children.
- Managing component state with useState.
- Creating custom hooks such as useFetch, useLocalStorage and useDebounce.
- Fetching API data using Axios and handling loading and error states.
- Managing application state with Redux Toolkit.
- Implementing optimistic updates with rollback.
- Using React Portals and Error Boundaries.
- Displaying 5,000 records using list virtualization.
- Integrating a React frontend with a Node.js and Express backend.
- Configuring Vite proxy and environment variables.

## Challenges
- Understanding how React components share and update state.
- Connecting the frontend to the backend API.
- Handling asynchronous API requests and errors.
- Implementing optimistic updates.
- Understanding list virtualization.

## How I Solved Them
- Practised each feature step by step.
- Used reusable components and custom hooks.
- Tested API endpoints using the backend.
- Used Redux Toolkit for shared state.
- Tested the production build using Vite Preview.

## Testing and Results
- Production build completed successfully.
- Production preview opened successfully.
- Backend health check returned "Server is running".
- Orders Summary displayed 8 backend orders.
- Portal modal opened and closed successfully.
- Virtualized list displayed 12 visible rows out of 5,000.

## Areas for Improvement
The following assessment features still need implementation and testing:
- Authentication and JWT silent refresh.
- Multipart file uploads with progress and cancellation.
- WebSocket or SSE live updates.
- Retry handling, exponential backoff and 429 Retry-After.
- Idempotency keys.
- MSW integration tests and additional performance testing.

## Conclusion
This project helped me understand React frontend development and full-stack API integration. I successfully built and tested several dashboard features. I also identified the remaining areas that need further development.
