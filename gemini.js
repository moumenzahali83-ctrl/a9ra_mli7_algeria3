module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
  const body = req.body || {};
  if (JSON.stringify(body).length > 200000) return res.status(413).json({ error: "too large" });
  const model = String(body.model || process.env.GEMINI_MODEL || "gemini-3.8-flash");
  if (!/^[\w.\-]+$/.test(model)) return res.status(400).json({ error: "bad model" });
  delete body.model;
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) }
  );
  res.status(r.status).setHeader("Content-Type", "application/json").send(await r.text());
};
