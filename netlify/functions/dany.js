exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  try {
    const {
      message = "",
      audioBase64 = "",
      audioMimeType = "audio/mp4",
      lang = "si-LK",
      history = [],
      knowledgeBase = "",
    } = JSON.parse(event.body || "{}");

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Missing GEMINI_API_KEY in Netlify Environment Variables." }),
      };
    }

    const systemInstruction = [
      "You are Dany AI, voice & chat assistant for Central Finance PLC Marketing Officers (Kandana / Sri Lanka).",
      "Answer concisely and accurately using the provided knowledge base for policy, valuation, FD, rental, and MO fuel figures.",
      `Match the user's language (lang hint: ${lang}: si-LK = Sinhala, ta-IN = Tamil, en-US = English).`,
      "If audio is provided, first transcribe/understand the spoken query accurately, then answer directly.",
      "KNOWLEDGE BASE:",
      knowledgeBase,
    ].join("\n");

    const userParts = [];
    if (audioBase64) {
      userParts.push({
        inlineData: {
          mimeType: audioMimeType || "audio/mp4",
          data: audioBase64,
        },
      });
      userParts.push({
        text: message || "Listen to this voice command and answer clearly.",
      });
    } else {
      userParts.push({ text: message });
    }

    const contents = [
      ...history,
      { role: "user", parts: userParts },
    ];

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: data.error?.message || "Gemini API request failed." }),
      };
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim() ||
      "No response generated.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message || "Function error" }),
    };
  }
};
