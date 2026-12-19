// Quick health check script for Render / uptime verification
const targetUrl = process.argv[2] || "http://localhost:5000/health";

fetch(targetUrl)
  .then(async (res) => {
    const body = await res.text();
    console.log(`Status: ${res.status}`, body);
    if (!res.ok) process.exit(1);
  })
  .catch((err) => {
    console.error("Health check failed:", err.message);
    process.exit(1);
  });
