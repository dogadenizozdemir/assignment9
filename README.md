# Reading List — Full-Stack Application (MongoDB & Mongoose)

A full-stack Reading List application built with **React (Vite)**, **Express**, and **MongoDB / Mongoose**. Users can manage authors, create and edit books with schema-enforced validation and tags, filter/sort/paginate results, track live reading statistics, and persist all data across server restarts.

---

## Project Structure

```text
assignment9/
├── compose.yaml                 # Optional local MongoDB 7 container
├── client/                      # React + Vite frontend
│   ├── .env.example
│   └── src/
│       ├── api/
│       │   ├── request.js       # Shared fetch wrapper & X-Total-Count parser
│       │   ├── authors.js       # /api/authors client functions
│       │   └── books.js         # /api/books & /api/stats client functions
│       └── components/
│           ├── StatsPanel.jsx   # Live overview & genre breakdown
│           ├── AuthorPanel.jsx  # Author creation & deletion (handles 409)
│           ├── BookForm.jsx     # Create/edit books with author select & tags
│           ├── FilterBar.jsx    # Search, author, genre, tag, status & sort controls
│           └── BookList.jsx     # Book cards, clickable tags & pagination
└── server/                      # Express + Mongoose REST API
    ├── .env.example
    ├── errors.js                # Centralized HTTP & Mongoose error translator
    ├── seed.js                  # Idempotent database seed script
    ├── server.js                # Express app, DB startup guard & routes
    └── models/
        ├── toJSON.js            # Shared transform (_id -> id, strips __v)
        ├── Author.js            # Author schema & validation
        └── Book.js              # Book schema, cross-field rules & unique index

        ---

## Architecture & Design Notes

* **Schema Validation & Update Lifecycle:** Mongoose enforces field constraints (`minlength`, `maxlength`, `enum`, custom array tag limits, and cross-field validation ensuring `rating` is only set when `read` is `true`). `PUT` and `PATCH` routes load the document first (`findById`), apply changes, and call `.save()` so all cross-field validators execute consistently.
* **Referential Integrity & `populate()`:** Each `Book` stores an `ObjectId` reference to an `Author` document. Read endpoints populate `author` with `{ id, name }`, while `DELETE /api/authors/:id` checks `Book.countDocuments({ author })` and returns `409 Conflict` if books still reference that author.
* **Case-Insensitive Uniqueness:** A compound unique index on `{ title, author }` with English strength-2 collation prevents duplicate books by the same author regardless of casing, and the centralized error handler translates MongoDB duplicate-key error `11000` into HTTP `409 Conflict`.
* **Live Statistics & Pagination:** `GET /api/stats` computes totals, read/unread counts, average rating, and per-genre counts directly from MongoDB via an aggregation pipeline (`$facet` + `$group`) rather than storing stale counters. `GET /api/books` runs the paginated query and `countDocuments` concurrently with `Promise.all` and exposes the total via `X-Total-Count`.
* **Persistence Across Restarts:** Replacing Lab 9's in-memory arrays with MongoDB ensures all authors, books, tags, and ratings survive backend restarts and redeploys.