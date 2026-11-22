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
