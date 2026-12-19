# Milestone 8 Capstone: StudyBridge (UN SDG 4 — Quality Education)

**StudyBridge** is a peer-to-peer study notes and doubt-solving web application built to support **SDG 4: Quality Education** by helping students share concise notes, code snippets, and debugging help in one place.

## Features
- Browse, search, and filter open study notes by subject (`HTML & CSS`, `JavaScript`, `Node & Express`, `React`, `MongoDB`)
- Publish new study notes and upvote helpful resources
- Post coding doubts, answer peers' questions, and request a quick study hint via `/api/ai-hint` (supports `GROQ_API_KEY` with an offline study-helper fallback)
- Persistent JSON storage (`data/store.json`) and REST API endpoints

## Run Locally
```bash
node server.js
```
Then open `http://localhost:4000` in your browser.
