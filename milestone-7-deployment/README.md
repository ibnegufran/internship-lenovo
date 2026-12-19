# Milestone 7: Full-Stack Deployment (Vercel & Render)

Configuration templates and checklist for deploying a React + Node.js + MongoDB application:

1. **Frontend on Vercel (`vercel.json`)**
   - Uses SPA rewrites so client-side routes resolve cleanly to `/index.html`.
   - Set `VITE_API_BASE_URL` in Vercel Project Settings -> Environment Variables.

2. **Backend on Render (`render.yaml`)**
   - Uses `npm install` + `npm start` and exposes `/health` for readiness checks.
   - Add `MONGODB_URI`, `GROQ_API_KEY`, and `CORS_ORIGIN` in Render's Environment tab (never commit `.env`).

3. **Verify live API**
   ```bash
   node healthcheck.js https://your-service.onrender.com/health
   ```
