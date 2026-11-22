# Assignment 9 - Reading List Full-Stack Application

A full-stack Reading List app built with Node.js, Express 5, and React (Vite).

## Project Structure
- `server/` - REST API built with Express 5 (in-memory storage)
- `client/` - React single-page application built with Vite
## Testing Evidence (curl)

### 1. GET /api/stats (Before Adding a Book)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 111
ETag: W/"6f-VhF4CHmhtP6COlVg6YSplJ1c6cI"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":6,"read":4,"unread":2,"averageRating":4.3,"byGenre":{"fantasy":1,"history":1,"fiction":2,"science":2}}
```

### 2. GET /api/books (200 - Combined Query Parameters)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 128
ETag: W/"80-L7aNVr9FlPNvs1KdmVostDSBxGc"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":3,"title":"The Left Hand of Darkness","author":"Ursula K. Le Guin","year":1969,"genre":"fiction","read":true,"rating":4}]
```

### 3. GET /api/books/1 (200 - Single Book)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-Hyywy/gzkRCvqljDHBWAi++ZYhE"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":1,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fantasy","read":true,"rating":5}
```

### 4. POST /api/books (201 - Created with Location Header)
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Location: /api/books/7
Content-Type: application/json; charset=utf-8
Content-Length: 109
ETag: W/"6d-5L2MxO6wkun9ykS8mgmvblsvcY8"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":7,"title":"Neuromancer","author":"William Gibson","year":1984,"genre":"fiction","read":true,"rating":5}
```

### 5. GET /api/stats (After Adding a Book)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 111
ETag: W/"6f-C3z67tV2FrfJ/LpZKj5Swl9t6Uc"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":7,"read":5,"unread":2,"averageRating":4.5,"byGenre":{"fantasy":1,"history":1,"fiction":3,"science":2}}
```

### 6. POST /api/books (400 - Invalid Body)
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 54
ETag: W/"36-2Rygc0uaNi6iZpfSVzMK4FGxgrE"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Title must be between 1 and 100 characters"}
```

### 7. GET /api/books (400 - Repeated Query Parameter)
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 54
ETag: W/"36-9SEUpnUx1GLF+4knO8j4ESs0EvU"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Query parameter 'genre' cannot be repeated"}
```

### 8. GET /api/books/999 (404 - Missing Book)
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

### 9. POST /api/books (409 - Duplicate Book)
```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 64
ETag: W/"40-Y8ZVtnRDFrTFCmvse+K/kdGoMVg"
Date: Sun, 22 Nov 2026 13:47:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"A book with the same title and author already exists"}
```

### 10. PUT /api/books/7 (200 - Full Replacement)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 123
ETag: W/"7b-aOxpkqOveyA+V1IuBEbrOBc8Sqs"
Date: Sun, 22 Nov 2026 13:47:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":7,"title":"Neuromancer (Revised)","author":"William Gibson","year":1984,"genre":"science","read":false,"rating":null}
```

### 11. PATCH /api/books/7 (200 - Partial Update)
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 119
ETag: W/"77-oDlSvOuKN6eSj+NLQROA2KC8ShU"
Date: Sun, 22 Nov 2026 13:47:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":7,"title":"Neuromancer (Revised)","author":"William Gibson","year":1984,"genre":"science","read":true,"rating":4}
```

### 12. DELETE /api/books/7 (204 - Deleted, No Body)
```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Date: Sun, 22 Nov 2026 13:47:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5


```

### 13. DELETE /api/books/7 (404 - Repeated Delete)
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Sun, 22 Nov 2026 13:47:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

## Installation & Running

### Prerequisites
- Node.js (current LTS, v20+ recommended)
- npm

### 1. Start the Backend Server
Open a terminal in the project root (`assignment9/`) and run:

    cd server
    npm install
    npm run dev

- The API server listens on `http://localhost:3000` by default.
- Environment variables (optional):
  - `PORT` (defaults to `3000`)
  - `CLIENT_ORIGIN` (defaults to `http://localhost:5173`)

### 2. Start the React Client
Open a second terminal in the project root (`assignment9/`) and run:

    cd client
    npm install
    cp .env.example .env
    npm run dev

- The React app runs on `http://localhost:5173` by default.
- Environment variable in `client/.env`:
  - `VITE_API_URL=http://localhost:3000`

## File Organization

    /assignment9
    ├── server/
    │   ├── server.js          # Express 5 app, CORS setup, API routes, 404/500 error middleware
    │   ├── booksStore.js      # In-memory book storage with async latency & immutable updates
    │   ├── validate.js        # Manual validation for payloads, PATCH merges, IDs, and queries
    │   ├── package.json
    │   └── package-lock.json
    ├── client/
    │   ├── src/
    │   │   ├── api/
    │   │   │   └── books.js   # Centralized fetch module with error handling & URLSearchParams
    │   │   ├── components/
    │   │   │   ├── BookForm.jsx    # Form for creating (POST) and editing (PUT) books
    │   │   │   ├── BookList.jsx    # Book cards with loading/error/empty states, PATCH & DELETE
    │   │   │   ├── FilterBar.jsx   # Search, genre/read filters, and sort controls
    │   │   │   └── StatsPanel.jsx  # Live reading statistics panel
    │   │   ├── App.jsx        # Main state management & AbortController request cleanup
    │   │   ├── App.css        # Application styles
    │   │   ├── index.css      # Base reset styles
    │   │   └── main.jsx       # React entry point
    │   ├── .env.example       # Documents VITE_API_URL
    │   ├── index.html
    │   └── package.json
    ├── .gitignore
    └── README.md

## Browser CORS Preflight Evidence (`OPTIONS`)

When creating, updating, or deleting a book from the React client (`http://localhost:5173`) to the API server (`http://localhost:3000`), the browser detects a cross-origin request with `Content-Type: application/json` (and methods `PUT`, `PATCH`, or `DELETE`) and automatically sends an `OPTIONS` preflight request before the main request:

- **Preflight Request (Browser DevTools -> Network tab):**
  - **Method & URL:** `OPTIONS http://localhost:3000/api/books`
  - **Status:** `204 No Content`
  - **Request Headers:**
    - `Origin: http://localhost:5173`
    - `Access-Control-Request-Method: POST`
    - `Access-Control-Request-Headers: content-type`
- **Preflight Response Headers (from Express `cors` middleware):**
  - `Access-Control-Allow-Origin: http://localhost:5173`
  - `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE`
  - `Access-Control-Allow-Headers: content-type`
  - `Vary: Origin`

Once the browser confirms that `http://localhost:5173` and `content-type` are permitted, it immediately sends the actual `POST /api/books` request.

## Self-Study Notes

- **`URLSearchParams`:** Used in `client/src/api/books.js` to construct query strings safely (`params.set(...)` and `params.toString()`). It automatically URL-encodes spaces and special characters in user search terms (`q`).
- **`String.prototype.localeCompare`:** Used in `server/server.js` when sorting books alphabetically by `title` or `author` (`a[sort].localeCompare(b[sort]) * direction`) so string sorting follows proper alphabetical rules.
- **`import.meta.env` & `VITE_` Prefix:** Vite exposes environment variables through `import.meta.env`, but only variables prefixed with `VITE_` (such as `VITE_API_URL`) are bundled into client code so private server variables are never accidentally leaked to the browser.
- **Empty `204` Response in Express 5:** In Express 5, `res.status(204).end()` returns a `204 No Content` status with an empty body for `DELETE /api/books/:id`. In `client/src/api/books.js`, checking `if (response.status === 204) return null;` avoids calling `response.json()` on an empty response body.
- **Cancelling `fetch` with `AbortController`:** Inside `App.jsx`'s `useEffect`, a new `AbortController` is created whenever filters change and its `signal` is passed to `fetchBooks`. The cleanup function calls `controller.abort()`, and the `.catch` block ignores `AbortError` so slow older requests never overwrite newer results.
- **Error Middleware Verification Route (`GET /api/crash`):** Added an intentional async error route (`GET /api/crash`) in `server/server.js` to prove that Express 5 catches rejected async handlers and forwards them to the 4-parameter error middleware (`500 { "error": "Something went wrong" }`).

## Reasoning Questions

1. **Parameters:** The `id` identifies a single specific book resource in the collection (`/api/books/:id`), which is the standard REST convention for targeting an individual item[cite: 2]. In contrast, `genre` and `sort` are optional modifiers that filter or reorder the entire collection without changing which resource endpoint is being requested[cite: 3]. If `id` were placed in the query string (such as `/api/books?id=1`), the endpoint would represent a filtered collection query rather than a direct resource URI, making routes like `PUT`, `PATCH`, and `DELETE` less semantically clear and requiring extra branching inside the collection handler.

2. **Body parsing (Experiment):** When `express.json()` is moved below the route definitions, Express no longer parses the incoming JSON payload before `POST /api/books` runs, so `req.body` is `undefined`. Inside `validateBookPayload(req.body)`, checking `!body || typeof body !== "object"` immediately triggers an early validation failure and the server returns a `400 Bad Request` response (`{ "error": "Request body must be a JSON object" }`).

3. **One response (Experiment):** When the `return` keyword is removed before an early `res.status(400).json(...)` response, JavaScript continues executing the rest of the route handler after sending the `400` response. When execution reaches the final `res.status(201)` or `res.status(200)` call, Express throws an `ERR_HTTP_HEADERS_SENT` error (`Cannot set headers after they are sent to the client`) because HTTP allows only one response per request[cite: 2, 4].

4. **PUT and PATCH:** `PATCH` is the better choice when toggling a book's `read` status or updating only its `rating` from the book card, because the client only needs to send `{ "read": true }` or `{ "rating": 5 }` without re-sending unchanged fields[cite: 2, 3]. `PUT` is the better choice when saving the full edit form (`BookForm`), because the user can modify multiple fields (`title`, `author`, `year`, `genre`, `read`, `rating`) at once and the client replaces the entire resource representation cleanly[cite: 2, 3].

5. **CORS (Experiment):** When `CLIENT_ORIGIN` is set to a wrong value (such as `http://localhost:9999`), the browser blocks the response and logs a CORS policy error in the DevTools console stating that the `Access-Control-Allow-Origin` header does not match `http://localhost:5173`. The server still receives and logs the incoming HTTP request (because the `cors` middleware simply attaches mismatched origin headers rather than dropping the TCP connection), and `curl` still works normally because CORS is a security restriction enforced only by web browsers, not command-line HTTP clients.

6. **Validation:** Client-side checks only improve user experience and can easily be bypassed by sending direct requests via `curl`, Postman, or browser DevTools. The server acts as the trust boundary for the application's data integrity, so it must independently enforce required fields, types, ranges, `read`/`rating` rules, and duplicate checks before mutating state[cite: 1, 2].

7. **State:** When the server restarts, any newly added, edited, or deleted books disappear and the list resets to the original 6 seed books[cite: 1]. This happens because the books array lives exclusively in the Node.js process's volatile RAM (`booksStore.js`)[cite: 1, 2]. To persist data across server restarts, the application needs a durable storage layer such as a relational or document database (e.g., PostgreSQL or MongoDB) or file-based storage on disk.

## Challenges Faced

- **Express 5 Wildcard Route Syntax:** Trying to use legacy Express 4 catch-all syntax (`app.all('/api/*', ...)`) caused path-to-regexp errors in Express 5[cite: 3]. Switching to `app.use('/api', ...)` solved unmatched `/api` 404 responses cleanly[cite: 3].
- **Stale Search & Filter Responses:** Rapidly typing in the search input initially risked slower earlier responses overwriting newer results. Adding `AbortController` cleanup inside `App.jsx`'s `useEffect` and ignoring `AbortError` ensured the UI always reflects the latest filter state[cite: 3, 4].
- **Keeping Server Data Immutable:** Ensuring that sorting (`GET /api/books`) and updates (`POST`, `PUT`, `PATCH`, `DELETE`) never mutated the underlying seed objects in place required cloning arrays (`[...result].sort(...)`) and returning shallow object copies from `booksStore.js`[cite: 1, 2, 3].