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
      "If audio is provided, first understand the spoken query accurately, then answer directly.",
      "KNOWLEDGE BASE:",
      knowledgeBase,
    ].join("\n");

    const inputParts = [];
    if (audioBase64) {
      inputParts.push({
        type: "audio",
        mime_type: audioMimeType || "audio/mp4",
        data: audioBase64,
      });
      inputParts.push({
        type: "text",
        text: message || "Listen to this voice command and answer clearly.",
      });
    } else {
      inputParts.push({
        type: "text",
        text: message,
      });
    }

    // Build simple context string from recent history
    const historyText = history
      .slice(-6)
      .map((h) => `${h.role === "user" ? "User" : "Dany"}: ${h.parts?.[0]?.text || ""}`)
      .join("\n");

    const fullPrompt = [
      systemInstruction,
      historyText ? `\nRecent conversation:\n${historyText}` : "",
      `\nUser query: ${message || "(see attached audio)"}`,
    ].join("\n");

    // Primary attempt: Interactions API (matches your AQ... key & cURL)
    const url = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const bodyPayload = audioBase64
      ? {
          model: "gemini-4-hydrogen",
          input: [
            { type: "text", text: fullPrompt },
            { type: "audio", mime_type: audioMimeType || "audio/mp4", data: audioBase64 },
          ],
        }
      : {
          model: "gemini-4-hydrogen",
          input: fullPrompt,
        };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(bodyPayload),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: data.error?.message || JSON.stringify(data) }),
      };
    }

    // Safely extract text from Interactions API response
    let reply = "";
    if (typeof data.output === "string") {
      reply = data.output;
    } else if (Array.isArray(data.outputs)) {
      reply = data.outputs.map((o) => o.text || o.content || "").join("").trim();
    } else if (data.candidates?.[0]?.content?.parts) {
      reply = data.candidates[0].content.parts.map((p) => p.text || "").join("").trim();
    } else {
      reply = data.text || data.response || JSON.stringify(data);
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: reply || "No response generated." }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message || "Function error" }),
    };
  }
};
