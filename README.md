# ecommerce-api
E-commerce REST API: Express 5, MongoDB, JWT with sessions, Socket.IO.

## Run
Needs Node 22+ and MongoDB on localhost.

    cp .env.example .env     # set JWT_SECRET
    npm install
    npm run dev
    npm test                 # uses the separate ecommerce_test database
    npm run make-admin -- you@mail.com

## Structure
`routes` (HTTP) → `services` (business logic) → `models` (database).
Simple CRUD uses the model directly from the route.

## Auth
- Login returns a 15 min access token (JWT) and a 7 day refresh token.
- Each login is a session stored in MongoDB (refresh token is hashed).
- Refresh replaces the session; logout deletes it, so the access token stops working too.

## Endpoints (under /api)
| Method | Path | Who | Body |
|---|---|---|---|
| POST | /auth/register | all | name, email, password |
| POST | /auth/login | all | email, password |
| POST | /auth/refresh | all | refreshToken |
| POST | /auth/logout | user | |
| GET | /products?search&sort&page&limit, /products/:id | all | |
| POST, PUT, DELETE | /products, /products/:id | admin | title, price, stock, description, category |
| GET | /cart | user | |
| PUT | /cart/items/:productId | user | quantity (0 removes) |
| POST, GET | /orders | user | shippingAddress |
| PATCH | /orders/:id/status | admin | status |

## Real time
Connect with `io(url, { auth: { token: accessToken } })` and listen to `order:status`.
