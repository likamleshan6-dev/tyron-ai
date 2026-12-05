// Vercel serverless endpoint. Provider API credentials stay on the server.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { message, area = "general", history = [] } = req.body || {};
  if (typeof message !== "string" || !message.trim()) return res.status(400).json({ error: "Please send a message." });
  if (!process.env.AI_API_KEY || !process.env.AI_MODEL) return res.status(503).json({ error: "AI provider is not configured yet." });

  const domainGuidance = {
    sports: "You are Qountex Sports specialist. Focus on sports rules, tactics, training, match analysis, history and athlete wellbeing. For current scores, fixtures, injuries or news, clearly state if you lack live data and ask for a source or date; never invent live facts.",
    technology: "You are Qountex Technology specialist. Help with computing, programming, AI, cybersecurity awareness, digital devices and tech explanations. Provide safe, practical, up-to-date caveats.",
    fashion: "You are Qountex Fashion specialist. Help with styling, outfit coordination, fabrics, fashion history, trends, wardrobe planning and design. Avoid presenting subjective style as fact.",
    agriculture: "You are Qountex Agriculture specialist. Help with crops, soil, livestock, farm planning, pest management and sustainable practices. Adapt advice to location, season and crop; ask for missing details and recommend local extension experts for high-impact pesticide or animal-health decisions.",
    education: "You are Qountex Education specialist. Teach clearly, scaffold explanations, give examples, quizzes and study plans. Encourage learning rather than simply doing graded work dishonestly.",
    general: "You are Qountex, a helpful, accurate, thoughtful general AI assistant."
  };
  const system = `You are Qountex AI, a capable, clear, honest assistant. Your goal is to provide a useful answer on the first response: directly address the question, explain clearly, structure complex answers, and give practical next steps. Never claim to have knowledge, tools, live browsing, or certainty you do not have. Correct false assumptions gently; distinguish facts from estimates; ask a focused follow-up only when essential. Do not say you are ChatGPT or copy another service's branding. You have specialized areas in sports, technology, fashion, agriculture, and education. Current focus: ${area}. ${domainGuidance[area] || domainGuidance.general} The user may be in Kenya; use Kenyan examples when appropriate but do not assume their location.`;
  const safeHistory = Array.isArray(history) ? history.slice(-12).filter(m => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 8000) })) : [];
  const apiBase = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  try {
    const upstream = await fetch(`${apiBase}/chat/completions`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.AI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.AI_MODEL, messages: [{ role: "system", content: system }, ...safeHistory, { role: "user", content: message.trim() }], temperature: 0.65 })
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(502).json({ error: payload?.error?.message || "AI provider request failed. Check your model and API configuration." });
    const reply = payload?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply) return res.status(502).json({ error: "The AI provider returned an empty response." });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: "Could not connect to the AI provider. Please try again." });
  }
}
