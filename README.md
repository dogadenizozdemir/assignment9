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