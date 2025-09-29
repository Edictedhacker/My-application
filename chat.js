// pages/api/chat.js
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 30;
const ipMap = new Map();

function checkRate(ip) {
  const now = Date.now();
  const rec = ipMap.get(ip);
  if (!rec) { ipMap.set(ip, {count:1, start: now}); return true; }
  if (now - rec.start > RATE_LIMIT_WINDOW_MS) {
    ipMap.set(ip, {count:1, start: now});
    return true;
  }
  rec.count++;
  return rec.count <= RATE_LIMIT_MAX;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  if (!checkRate(ip)) return res.status(429).json({ error: "Too many requests" });

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== "string") return res.status(400).json({ error: "prompt required" });

  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) return res.status(500).json({ error: "Server missing OPENAI_API_KEY" });

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are Ultron — a concise, professional AI assistant. Provide clear structured answers when suitable." },
          { role: "user", content: prompt }
        ],
        max_tokens: 800,
        temperature: 0.25
      })
    });

    const data = await r.json();
    if (!r.ok) {
      console.error("OpenAI error:", data);
      return res.status(500).json({ error: data.error?.message || "OpenAI request failed", details: data });
    }

    const reply = data.choices?.[0]?.message?.content || "No response from model";
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Server failed to call model" });
  }
}