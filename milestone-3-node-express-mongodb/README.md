# Milestone 3: Node.js, Express & MongoDB

Simple Express API showing route modularization, JSON body parsing, and connecting to MongoDB (with an automatic in-memory fallback if no local MongoDB instance is running).

## Setup
```bash
npm install
cp .env.example .env
npm start
```

Endpoints:
- `GET /` — health check and DB connection status
- `GET /api/notes` — list study notes
- `POST /api/notes` — add a note (`{ "title": "...", "topic": "..." }`)
