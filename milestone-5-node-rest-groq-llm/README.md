# Milestone 5: Node.js RESTful APIs & LLM Integration (Groq)

Demonstrates keeping API keys safely on the backend and exposing a clean REST endpoint that forwards student questions to Groq's Chat Completions API.

## Setup
```bash
npm install
cp .env.example .env
# Add your GROQ_API_KEY inside .env
npm start
```

Example request:
```bash
curl -X POST http://localhost:5001/api/assistant/ask \
  -H "Content-Type: application/json" \
  -d '{"topic":"REST APIs","question":"What is the difference between PUT and PATCH?"}'
```
