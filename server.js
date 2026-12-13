const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

app.get("/api/check", async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.status(400).json({ error: "URL required" });
  }

  try {
    const target = new URL(url);

    if (!["http:", "https:"].includes(target.protocol)) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    const start = Date.now();
    const response = await fetch(target, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(15000)
    });

    res.json({
      status: response.status,
      online: response.ok,
      responseTime: Date.now() - start,
      checkedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.send("Website Monitor is running");
});

app.listen(process.env.PORT || 3000, "0.0.0.0");
