
# API Contract

## Project
Live Order & Incident Operations Dashboard

## Base URL
http://localhost:5000

## 1. Health Check

### GET /health

Checks whether the backend server is running.

Success response: 200 OK

{
  "status": "OK",
  "message": "Server is running"
}

## 2. Get Orders

### GET /api/orders

Returns a list of orders.

Query parameters:

- q: Search orders by name.
- page: Page number (default: 1).
- limit: Number of records per page (default: 10).

Example:

GET /api/orders?q=delayed&page=1&limit=10

Success response: 200 OK

{
  "items": [
    {
      "id": 5,
      "name": "Delayed Order 1005",
      "status": "Active"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}

## 3. Get One Order

### GET /api/orders/:id

Returns one order by ID.

Success response: 200 OK

Error response: 404 Not Found

{
  "message": "Order not found"
}

## 4. Create Order

### POST /api/orders

Request body:

{
  "name": "Order 1009",
  "status": "Active"
}

Success response: 201 Created

Returns the newly created order.

Validation error: 400 Bad Request

{
  "message": "Order name is required"
}

## 5. Update Order

### PUT /api/orders/:id

Request body:

{
  "status": "Completed"
}

Success response: 200 OK

Error response: 404 Not Found

## 6. Delete Order

### DELETE /api/orders/:id

Deletes an order by ID.

Success response: 200 OK

{
  "message": "Order deleted successfully"
}

Error response: 404 Not Found

## Notes

- The frontend uses Axios for API requests.
- Vite proxies /api and /health to the backend.
- The backend runs on port 5000.
- Pagination is supported using page and limit.
