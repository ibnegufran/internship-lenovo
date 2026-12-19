const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 4000;
const PUBLIC_DIR = path.join(__dirname, "public");
const STORE_PATH = path.join(__dirname, "data", "store.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function readStore() {
  const raw = fs.readFileSync(STORE_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

async function generateStudyHint(question, subject) {
  const apiKey = process.env.GROQ_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
          temperature: 0.4,
          max_tokens: 200,
          messages: [
            {
              role: "system",
              content: `Give a short, beginner-friendly study hint for ${subject} in 2-3 sentences.`,
            },
            { role: "user", content: question },
          ],
        }),
      });
      if (response.ok) {
        const json = await response.json();
        const text = json.choices?.[0]?.message?.content?.trim();
        if (text) return { source: "groq-llm", hint: text };
      }
    } catch {
      // Fall back to local topic guidance if network or key isn't set
    }
  }

  const hintsBySubject = {
    "HTML & CSS":
      "Check semantic container tags first, then inspect padding, border, and margin in browser DevTools to verify layout spacing.",
    JavaScript:
      "Log the value and type right before the failing line, and double-check whether your callback returns a new value or mutates state.",
    "Node & Express":
      "Verify app.use(express.json()) is registered above your routes and check the HTTP status and route path in the Network tab.",
    React:
      "Confirm state updates return a new array/object reference instead of mutating state directly, and check unique key props on lists.",
    MongoDB:
      "Check your schema field names and required validators, and confirm MONGODB_URI points to the right database collection.",
  };

  return {
    source: "local-study-helper",
    hint:
      hintsBySubject[subject] ||
      "Break the problem into input, processing, and output steps, and test one small case first.",
  };
}

function serveStatic(reqPath, res) {
  const safePath = reqPath === "/" ? "/index.html" : reqPath;
  const fullPath = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const ext = path.extname(fullPath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    return res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname === "/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, app: "StudyBridge-SDG4" });
  }

  if (pathname === "/api/resources" && req.method === "GET") {
    const store = readStore();
    const subject = url.searchParams.get("subject");
    const query = (url.searchParams.get("q") || "").trim().toLowerCase();

    const filtered = store.resources.filter((item) => {
      const matchesSubject = !subject || subject === "All" || item.subject === subject;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query);
      return matchesSubject && matchesQuery;
    });

    return sendJson(res, 200, filtered);
  }

  if (pathname === "/api/resources" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const title = String(body.title || "").trim();
      const subject = String(body.subject || "").trim();
      const type = String(body.type || "Notes").trim();
      const summary = String(body.summary || "").trim();
      const author = String(body.author || "Student Contributor").trim();

      if (!title || !subject || !summary) {
        return sendJson(res, 400, { error: "Title, subject, and summary are required." });
      }

      const store = readStore();
      const created = {
        id: `res-${Date.now()}`,
        title,
        subject,
        type,
        summary,
        author,
        upvotes: 1,
        createdAt: new Date().toISOString(),
      };
      store.resources.unshift(created);
      writeStore(store);
      return sendJson(res, 201, created);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const upvoteMatch = pathname.match(/^\/api\/resources\/([^/]+)\/upvote$/);
  if (upvoteMatch && req.method === "PATCH") {
    const store = readStore();
    const item = store.resources.find((r) => r.id === upvoteMatch[1]);
    if (!item) return sendJson(res, 404, { error: "Resource not found" });
    item.upvotes += 1;
    writeStore(store);
    return sendJson(res, 200, item);
  }

  const deleteMatch = pathname.match(/^\/api\/resources\/([^/]+)$/);
  if (deleteMatch && req.method === "DELETE") {
    const store = readStore();
    const before = store.resources.length;
    store.resources = store.resources.filter((r) => r.id !== deleteMatch[1]);
    if (store.resources.length === before) {
      return sendJson(res, 404, { error: "Resource not found" });
    }
    writeStore(store);
    return sendJson(res, 200, { deleted: true });
  }

  if (pathname === "/api/doubts" && req.method === "GET") {
    const store = readStore();
    return sendJson(res, 200, store.doubts);
  }

  if (pathname === "/api/doubts" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const subject = String(body.subject || "JavaScript").trim();
      const question = String(body.question || "").trim();
      const askedBy = String(body.askedBy || "Peer Student").trim();
      if (!question) {
        return sendJson(res, 400, { error: "Question cannot be empty." });
      }

      const store = readStore();
      const created = {
        id: `dbt-${Date.now()}`,
        subject,
        question,
        answer: "",
        resolved: false,
        askedBy,
        createdAt: new Date().toISOString(),
      };
      store.doubts.unshift(created);
      writeStore(store);
      return sendJson(res, 201, created);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const resolveMatch = pathname.match(/^\/api\/doubts\/([^/]+)\/resolve$/);
  if (resolveMatch && req.method === "PATCH") {
    try {
      const body = await parseBody(req);
      const answer = String(body.answer || "").trim();
      if (!answer) return sendJson(res, 400, { error: "Answer text is required." });

      const store = readStore();
      const doubt = store.doubts.find((d) => d.id === resolveMatch[1]);
      if (!doubt) return sendJson(res, 404, { error: "Doubt not found" });

      doubt.answer = answer;
      doubt.resolved = true;
      writeStore(store);
      return sendJson(res, 200, doubt);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/api/ai-hint" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const question = String(body.question || "").trim();
      const subject = String(body.subject || "Web Development").trim();
      if (!question) return sendJson(res, 400, { error: "Question is required." });
      const result = await generateStudyHint(question, subject);
      return sendJson(res, 200, result);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return serveStatic(pathname, res);
});

server.listen(PORT, () => {
  console.log(`StudyBridge (SDG 4) running at http://localhost:${PORT}`);
});
