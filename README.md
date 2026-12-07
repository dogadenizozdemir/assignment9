# Reading List — Multi-User Full-Stack Application (JWT & RBAC)

A multi-user Reading List application built with **React (Vite + React Router)**, **Express**, and **MongoDB / Mongoose**. Users register and sign in with hashed passwords (`bcrypt`) and stateless **JWT** bearer tokens, manage personal owner-scoped reading lists and live statistics, and interact with shared authors under role-based access control (`user` vs. `admin`).

---

## Project Structure

```text
assignment9/
├── compose.yaml                 # Optional local MongoDB 7 container
├── client/                      # React + Vite + React Router frontend
│   ├── .env.example
│   └── src/
│       ├── AuthContext.jsx      # Auth state, localStorage persistence & 401 expiry handler
│       ├── ProtectedRoute.jsx   # Redirects unauthenticated visitors to /login
│       ├── App.jsx              # React Router routes (/login, /books)
│       ├── main.jsx             # BrowserRouter + AuthProvider root
│       ├── api/
│       │   ├── request.js       # Shared fetch wrapper, Bearer header & 401 interceptor
│       │   ├── auth.js          # /api/auth/register, /login, /me client functions
│       │   ├── authors.js       # /api/authors client functions (GET/POST/PATCH/DELETE)
│       │   └── books.js         # /api/books & /api/stats client functions
│       ├── pages/
│       │   ├── LoginPage.jsx    # Sign In / Create Account tabs & session expiry banner
│       │   └── BooksPage.jsx    # Protected reading list view with session bar & role UI
│       └── components/
│           ├── StatsPanel.jsx   # Live owner-scoped overview & genre breakdown
│           ├── AuthorPanel.jsx  # Shared authors list; edit/delete shown only to admins
│           ├── BookForm.jsx     # Create/edit books with author select & tags
│           ├── FilterBar.jsx    # Search, author, genre, tag, status & sort controls
│           └── BookList.jsx     # Book cards, clickable tags & pagination
└── server/                      # Express + Mongoose REST API
    ├── .env.example
    ├── errors.js                # Centralized HTTP & Mongoose error translator
    ├── seed.js                  # Idempotent multi-user database seed script
    ├── seed-admin.js            # Idempotent admin bootstrap script via env vars
    ├── server.js                # Express app, JWT startup guard, auth & resource routes
    ├── middleware/
    │   ├── logger.js            # Concise request logger
    │   ├── validateId.js        # ObjectId route parameter validator
    │   └── auth.js              # requireAuth (JWT verification) & requireRole(role)
    └── models/
        ├── toJSON.js            # Shared transform (_id -> id, strips __v)
        ├── User.js              # User schema (bcrypt passwordHash hidden, role enum)
        ├── Author.js            # Author schema & validation
        └── Book.js              # Owner-scoped Book schema & compound unique index
---

## API Verification (`curl --include`)

#### 1. Register New User (`POST /api/auth/register` -> `201 Created`)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 155
ETag: W/"9b-4VQHQN0ZkgkBTnpnT++wORUSbkc"
Date: Mon, 07 Dec 2026 16:49:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"charlie@example.com","role":"user","createdAt":"2026-12-07T16:49:11.452Z","updatedAt":"2026-12-07T16:49:11.452Z","id":"6b16e3877ec2a8ab724ae21a"}
```

#### 2. Duplicate Registration (`POST /api/auth/register` -> `409 Conflict`)

```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 53
ETag: W/"35-NOQPYJ3cv7c3StACFp1g1xDrMhw"
Date: Mon, 07 Dec 2026 16:49:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"An account with this email already exists"}
```

#### 3. Login Valid Credentials (`POST /api/auth/login` -> `200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 364
ETag: W/"16c-xvl2vKKqQDyPO36huTW7ED26r8U"
Date: Mon, 07 Dec 2026 16:49:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YjE2ZTM4NGJhMjMyYTUxZjhlZTdiNmQiLCJyb2xlIjoidXNlciIsImlhdCI6MTc5NjY2MjE1MiwiZXhwIjoxNzk2NjY1NzUyfQ.tjOlNSQoMldOKmifcLkLPpnHsC6eOViIIUPU6aOY4Yo","user":{"email":"alice@example.com","role":"user","createdAt":"2026-12-07T16:49:08.383Z","updatedAt":"2026-12-07T16:49:08.383Z","id":"6b16e384ba232a51f8ee7b6d"}}
```

#### 4. Login Wrong Password (`POST /api/auth/login` -> `401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 37
ETag: W/"25-3YG4LRpklFolV4uVOnUIRm2hZA0"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid email or password"}
```

#### 5. Current User Profile (`GET /api/auth/me` -> `200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 153
ETag: W/"99-58kPt1lYIceD+VbFWyptew0CH8s"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"alice@example.com","role":"user","createdAt":"2026-12-07T16:49:08.383Z","updatedAt":"2026-12-07T16:49:08.383Z","id":"6b16e384ba232a51f8ee7b6d"}
```

#### 6. Protected Route Without Token (`GET /api/books` -> `401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-5acMW0iwqotvKDNixkkFKwa08HY"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Authentication required"}
```

#### 7. Protected Route With Tampered Token (`GET /api/books` -> `401 Unauthorized`)

```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 36
ETag: W/"24-GNDyEGK1yBKJB1sFHYU2n5ZGC54"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid or expired token"}
```

#### 8. List Books as Alice (`GET /api/books` -> `200 OK`, Owner-Scoped)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
X-Total-Count: 5
Content-Type: application/json; charset=utf-8
Content-Length: 1661
ETag: W/"67d-DpAWz6O3CjyWftZM+b7Rkv5zHkM"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"title":"Dune","author":{"name":"Frank Herbert","id":"6b16e384ba232a51f8ee7b70"},"owner":"6b16e384ba232a51f8ee7b6d","year":1965,"genre":"fiction","tags":["sci-fi","classic","desert"],"read":true,"rating":5,"createdAt":"2026-12-07T16:49:09.007Z","updatedAt":"2026-12-07T16:49:09.007Z","id":"6b16e385ba232a51f8ee7b75"},{"title":"Dune Messiah","author":{"name":"Frank Herbert","id":"6b16e384ba232a51f8ee7b70"},"owner":"6b16e384ba232a51f8ee7b6d","year":1969,"genre":"fiction","tags":["sci-fi","sequel"],"read":true,"rating":4,"createdAt":"2026-12-07T16:49:09.007Z","updatedAt":"2026-12-07T16:49:09.007Z","id":"6b16e385ba232a51f8ee7b76"},{"title":"The Left Hand of Darkness","author":{"name":"Ursula K. Le Guin","id":"6b16e384ba232a51f8ee7b71"},"owner":"6b16e384ba232a51f8ee7b6d","year":1969,"genre":"fiction","tags":["sci-fi","anthropology"],"read":true,"rating":5,"createdAt":"2026-12-07T16:49:09.007Z","updatedAt":"2026-12-07T16:49:09.007Z","id":"6b16e385ba232a51f8ee7b77"},{"title":"A Wizard of Earthsea","author":{"name":"Ursula K. Le Guin","id":"6b16e384ba232a51f8ee7b71"},"owner":"6b16e384ba232a51f8ee7b6d","year":1968,"genre":"fantasy","tags":["magic","classic"],"read":false,"rating":null,"createdAt":"2026-12-07T16:49:09.007Z","updatedAt":"2026-12-07T16:49:09.007Z","id":"6b16e385ba232a51f8ee7b78"},{"title":"Sapiens: A Brief History of Humankind","author":{"name":"Yuval Noah Harari","id":"6b16e384ba232a51f8ee7b73"},"owner":"6b16e384ba232a51f8ee7b6d","year":2011,"genre":"history","tags":["anthropology","bestseller"],"read":true,"rating":4,"createdAt":"2026-12-07T16:49:09.007Z","updatedAt":"2026-12-07T16:49:09.007Z","id":"6b16e385ba232a51f8ee7b79"}]
```

#### 9. Create Book as Alice (`POST /api/books` -> `201 Created`, Spoofed Owner Ignored)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Location: /api/books/6b16e3897ec2a8ab724ae21c
Content-Type: application/json; charset=utf-8
Content-Length: 313
ETag: W/"139-mv0xF82quD0p91DRLsjNQTL+SHU"
Date: Mon, 07 Dec 2026 16:49:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"God Emperor of Dune","author":{"name":"Frank Herbert","id":"6b16e384ba232a51f8ee7b70"},"owner":"6b16e384ba232a51f8ee7b6d","year":1981,"genre":"fiction","tags":["sci-fi"],"read":true,"rating":5,"createdAt":"2026-12-07T16:49:13.818Z","updatedAt":"2026-12-07T16:49:13.818Z","id":"6b16e3897ec2a8ab724ae21c"}
```

#### 10. Cross-User Read Attempt by Bob (`GET /api/books/:id` -> `404 Not Found`)

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Mon, 07 Dec 2026 16:49:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

#### 11. Cross-User Delete Attempt by Bob (`DELETE /api/books/:id` -> `404 Not Found`)

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Mon, 07 Dec 2026 16:49:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

#### 12. Regular User Creates Author (`POST /api/authors` -> `201 Created`)

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Location: /api/authors/6b16e38a7ec2a8ab724ae21d
Content-Type: application/json; charset=utf-8
Content-Length: 149
ETag: W/"95-il4Ezf07+yG4iueE0pZHdapUQiw"
Date: Mon, 07 Dec 2026 16:49:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"name":"Arthur C. Clarke","born":1917,"createdAt":"2026-12-07T16:49:14.355Z","updatedAt":"2026-12-07T16:49:14.355Z","id":"6b16e38a7ec2a8ab724ae21d"}
```

#### 13. Regular User Forbidden From Updating Author (`PATCH /api/authors/:id` -> `403 Forbidden`)

```http
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 47
ETag: W/"2f-Ie/d1BAZp7sDtV+/veRU8FT6f6g"
Date: Mon, 07 Dec 2026 16:49:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden: insufficient permissions"}
```

#### 14a. Admin Updates Author (`PATCH /api/authors/:id` -> `200 OK`)

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 149
ETag: W/"95-jRzEUGqzm7kVyRaEbAaCVkOOv08"
Date: Mon, 07 Dec 2026 16:49:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"name":"Arthur C. Clarke","born":1918,"createdAt":"2026-12-07T16:49:14.355Z","updatedAt":"2026-12-07T16:49:14.701Z","id":"6b16e38a7ec2a8ab724ae21d"}
```

#### 14b. Admin Deletes Author (`DELETE /api/authors/:id` -> `204 No Content`)

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Date: Mon, 07 Dec 2026 16:49:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

---

## Database & CORS Preflight Verification

### Raw `users` Collection Inspection (No Plaintext Passwords)

Querying the MongoDB `users` collection directly confirms that only `bcrypt` hashes (`$2b$12$...`) are persisted and no `password` field exists:

```json
[
  {
    "_id": "6b16e384ba232a51f8ee7b6f",
    "email": "admin@example.com",
    "passwordHash": "$2b$12$5OfBAIXTDcWf2.Y.xeSfy.IyTz/GhK.s/KHyA0wZxqkMz/1WrL5Ma",
    "role": "admin"
  },
  {
    "_id": "6b16e384ba232a51f8ee7b6e",
    "email": "bob@example.com",
    "passwordHash": "$2b$12$5OfBAIXTDcWf2.Y.xeSfy.IyTz/GhK.s/KHyA0wZxqkMz/1WrL5Ma",
    "role": "user"
  },
  {
    "_id": "6b16e384ba232a51f8ee7b6d",
    "email": "alice@example.com",
    "passwordHash": "$2b$12$5OfBAIXTDcWf2.Y.xeSfy.IyTz/GhK.s/KHyA0wZxqkMz/1WrL5Ma",
    "role": "user"
  },
  {
    "_id": "6b16e3877ec2a8ab724ae21a",
    "email": "charlie@example.com",
    "passwordHash": "$2b$12$soYjGyNb8RzBZ.I5rTQ15.01d3d./dJRRhA69mpkfFlQE5H1v3zRO",
    "role": "user"
  }
]
```

### CORS `OPTIONS` Preflight Without `Authorization` Header (`204 No Content`)

Browser preflight `OPTIONS` requests succeed without a Bearer token because `cors()` runs before `requireAuth`:

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin, Access-Control-Request-Headers
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Allow-Headers: Authorization
Access-Control-Expose-Headers: X-Total-Count
Content-Length: 0
Date: Mon, 07 Dec 2026 17:08:23 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

---

## Practical Experiments

### 1. Startup Guard With a Short `JWT_SECRET`
Starting the server with `JWT_SECRET=too-short` fails immediately before listening on the port:
```text
$ JWT_SECRET=too-short node server/server.js
Fatal: JWT_SECRET must be set and at least 32 characters long.
```

### 2. Verifying a Token Signed With a Different Secret
A token signed with `HS256` using an unknown secret fails `jwt.verify()` in `requireAuth` and returns `401 Unauthorized`:
```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 36
ETag: W/"24-GNDyEGK1yBKJB1sFHYU2n5ZGC54"
Date: Mon, 07 Dec 2026 17:27:29 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid or expired token"}
```

### 3. Cross-User Book Access (`404 Not Found`) vs. Shared Author Mutation (`403 Forbidden`)
- **Owner-scoped books (`GET /api/books/:id`):** Querying `Book.findOne({ _id, owner: req.user._id })` returns `null` when Bob requests Alice's book ID, producing `404 Not Found` so resource existence is not leaked to unauthorized users.
- **Shared authors (`PATCH /api/authors/:id`):** Authors are shared across users, so existence is public to authenticated users; `requireRole("admin")` rejects a regular `user` with `403 Forbidden` (`Admin access required`).

### 4. Expired Token Handling Across Backend and Frontend
- **Backend:** When `exp` passes, `jwt.verify()` throws `TokenExpiredError`, which `requireAuth` translates into `401 Unauthorized` with `WWW-Authenticate: Bearer`.
- **Frontend:** In `client/src/api/request.js`, any `401` response on a non-auth endpoint triggers `onUnauthorized()`, causing `AuthContext` to remove `readinglist_token` and `readinglist_user` from `localStorage` and redirect to `/login` with the banner `Your session has expired`.

---

## Architecture & Security Reasoning

1. **Authentication vs. Authorization:**
   Authentication (`requireAuth`) verifies *who* the caller is by validating their credentials at login or verifying the signed `Bearer` JWT on subsequent requests. Authorization (`requireRole("admin")` and `owner: req.user._id` query filters) determines *what* that authenticated identity is permitted to read or modify.

2. **Why `bcrypt` (Cost 12) Instead of Fast Hashes Like SHA-256:**
   Cryptographic hashes such as SHA-256 are designed for speed, allowing attackers with GPUs to test billions of guesses per second against a leaked database. `bcrypt` is deliberately slow and memory-hard, embeds a unique per-user cryptographic salt to defeat rainbow tables, and scales its work factor (`12` rounds) as hardware improves.

3. **Why a Client Cannot Escalate Privileges by Editing the JWT Payload:**
   Although the JWT header and payload (`{ sub, role, iat, exp }`) are Base64URL-encoded and readable by anyone, the third segment is an `HMAC-SHA256` signature computed with the server-only `JWT_SECRET`. Changing `"role":"user"` to `"role":"admin"` invalidates the signature, causing `jwt.verify()` to reject the token with `401 Unauthorized`.

4. **Why `owner` Is Assigned From `req.user._id` Rather Than `req.body.owner`:**
   Request bodies are fully controlled by the client. Trusting `req.body.owner` would allow an attacker to create records inside another user's reading list or forge ownership. Deriving `owner` exclusively from the verified JWT subject (`req.user._id`) guarantees server-enforced tenant isolation.

5. **Why `cors()` Must Run Before `requireAuth`:**
   Browsers send an unauthenticated `OPTIONS` preflight request before cross-origin requests carrying an `Authorization` header. If `requireAuth` ran before `cors()`, the preflight would fail with `401 Unauthorized` and the browser would block the actual API request.

6. **Why Cross-User Book Access Returns `404` While Author Mutation Returns `403`:**
   Books are private per user; filtering by `{ _id, owner: req.user._id }` returns `404 Not Found` for another user's book ID so the server does not confirm whether that ID exists. Authors are shared across all authenticated users, so their existence is known and `requireRole("admin")` explicitly returns `403 Forbidden` when a non-admin attempts `PATCH` or `DELETE`.

7. **Defense-in-Depth for `passwordHash` Exclusion:**
   Setting `select: false` prevents Mongoose from returning `passwordHash` in normal `find()` / `findById()` queries, while deleting `ret.passwordHash` in the shared `toJSON` transform guarantees that newly created documents (`user.toJSON()`) or queries using `.select("+passwordHash")` never leak the hash in HTTP JSON responses.

---

## Self-Study & Key Takeaways

- **Stateless Session Lifecycle:** Storing a signed JWT in `localStorage` keeps the Express backend stateless across restarts while allowing `AuthContext` to rehydrate the session via `GET /api/auth/me` on page reload and clear stale credentials immediately when a `401` response arrives.
- **Defense Against Timing & Enumeration Leaks:** Comparing non-existent emails against a real cost-12 dummy hash prevents user-enumeration via response timing, while returning `404 Not Found` (rather than `403`) on cross-user book lookups avoids revealing valid object IDs belonging to other accounts.
- **Separation of Concerns Across Layers:** Centralizing `Bearer` token attachment and `401` expiration handling inside `client/src/api/request.js` keeps page components clean, just as `requireAuth` and `requireRole("admin")` isolate authentication and role checks from route business logic.
