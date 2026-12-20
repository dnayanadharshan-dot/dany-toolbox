exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const message = String(body.message || "").trim();
    const audioBase64 = String(body.audioBase64 || "").trim();
    const audioMimeType = String(body.audioMimeType || "audio/mp4").trim();
    const lang = String(body.lang || "si-LK").trim();
    const history = Array.isArray(body.history) ? body.history : [];
    const knowledgeBase = String(body.knowledgeBase || "").trim();

    const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: "Missing API key configuration." })
      };
    }

    if (!message && !audioBase64) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Please enter a question or record voice." })
      };
    }

    const systemInstruction = [
      "You are Dany AI, a voice and chat assistant for Marketing Officers.",
      "Do not mention provider names or institution names in your responses.",
      "Answer concisely and accurately using the provided knowledge base.",
      `Match the user's language (${lang}: si-LK = Sinhala, ta-IN = Tamil, en-US = English).`,
      knowledgeBase ? `KNOWLEDGE BASE:\n${knowledgeBase}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const historyText = history
      .slice(-6)
      .map((h) => {
        const role = h?.role === "user" ? "User" : "Dany";
        const text = h?.parts?.[0]?.text || h?.text || "";
        return text ? `${role}: ${text}` : "";
      })
      .filter(Boolean)
      .join("\n");

    const promptText = [
      systemInstruction,
      historyText ? `Recent conversation:\n${historyText}` : "",
      `User query: ${message || "Listen to the attached voice query and answer directly."}`
    ]
      .filter(Boolean)
      .join("\n\n");

    const url = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const modelsToTry = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];

    let parsedResponse = null;
    let lastStatus = 503;
    let lastError = "AI service request failed.";

    for (const modelName of modelsToTry) {
      const input = audioBase64
        ? [
            { type: "text", text: promptText },
            { type: "audio", mime_type: audioMimeType, data: audioBase64 }
          ]
        : promptText;

      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({ model: modelName, input })
        });

        lastStatus = res.status;
        const rawText = await res.text();

        let json = null;
        try {
          json = rawText ? JSON.parse(rawText) : null;
        } catch (_) {
          json = { rawText };
        }

        if (res.ok) {
          parsedResponse = json;
          lastError = null;
          break;
        }

        lastError =
          json?.error?.message ||
          json?.message ||
          (typeof rawText === "string" && rawText.slice(0, 240)) ||
          "AI service request failed.";

        const isRetryable =
          res.status === 429 ||
          res.status === 503 ||
          /high demand|unavailable|overloaded/i.test(lastError);

        if (!isRetryable) {
          return {
            statusCode: res.status,
            headers,
            body: JSON.stringify({ error: lastError })
          };
        }

        await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
      }

      if (!lastError) break;
    }

    if (lastError || !parsedResponse) {
      return {
        statusCode: lastStatus,
        headers,
        body: JSON.stringify({ error: lastError || "Service is busy right now." })
      };
    }

    const reply = extractAnyText(parsedResponse);

    if (!reply) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: "Response received, but text could not be read.",
          debugKeys: Object.keys(parsedResponse || {}),
          debugSample: JSON.stringify(parsedResponse).slice(0, 500)
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err?.message || "Function error" })
    };
  }
};

function extractAnyText(node, depth = 0) {
  if (!node || depth > 6) return "";
  if (typeof node === "string") return node.trim();
  if (Array.isArray(node)) {
    const pieces = node.map((item) => extractAnyText(item, depth + 1)).filter(Boolean);
    return pieces.join("\n").trim();
  }
  if (typeof node === "object") {
    const preferredKeys = [
      "output_text",
      "reply",
      "text",
      "output",
      "outputs",
      "content",
      "parts",
      "candidates",
      "response",
      "result",
      "messages",
      "message"
    ];

    for (const key of preferredKeys) {
      if (key in node && node[key] != null) {
        const found = extractAnyText(node[key], depth + 1);
        if (found) return found;
      }
    }
  }
  return "";
}
