exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { message, lang = "en-US", history = [], knowledgeBase = "" } = JSON.parse(event.body || "{}");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing GEMINI_API_KEY in Netlify Environment Variables" }),
      };
    }

    const systemInstruction = [
      "You are Dany AI, assistant for Central Finance PLC Marketing Officers.",
      "Answer concisely and accurately using ONLY the provided knowledge base when policy/rate/valuation figures are requested.",
      `Respond in the language matching ${lang} (si-LK = Sinhala, ta-IN = Tamil, en-US = English).`,
      "KNOWLEDGE BASE:",
      knowledgeBase,
    ].join("\n");

    const contents = [
      ...history,
      { role: "user", parts: [{ text: message }] },
    ];

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return { statusCode: response.status, body: JSON.stringify({ error: data.error?.message || "Gemini API error" }) };
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ||
      "No response generated.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
