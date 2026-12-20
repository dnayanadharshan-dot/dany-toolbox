exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const {
      message = "",
      audioBase64 = "",
      audioMimeType = "audio/mp4",
      lang = "si-LK",
      history = [],
      knowledgeBase = ""
    } = JSON.parse(event.body || "{}");

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Missing API key configuration." })
      };
    }

    const systemInstruction = [
      "You are Dany AI, a voice and chat assistant for Marketing Officers.",
      "Do not mention provider names or institution names in your responses.",
      "Answer concisely and accurately using the provided knowledge base for policy, valuation, FD, rental, and MO fuel figures.",
      `Match the user's language (lang hint: ${lang}: si-LK = Sinhala, ta-IN = Tamil, en-US = English).`,
      "If audio is provided, first understand the spoken query accurately, then answer directly.",
      "If a figure or policy detail is not in the knowledge base, say so instead of guessing.",
      "KNOWLEDGE BASE:",
      knowledgeBase
    ].join("\n");

    const historyText = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h) => `${h.role === "user" ? "User" : "Dany"}: ${h.parts?.[0]?.text || ""}`)
          .join("\n")
      : "";

    const fullPrompt = [
      systemInstruction,
      historyText ? `\nRecent conversation:\n${historyText}` : "",
      `\nUser query: ${message || "(see attached audio)"}`
    ].join("\n");

    const url = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const modelsToTry = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];

    let data = null;
    let lastStatus = 503;
    let lastError = "AI service request failed.";

    for (const modelName of modelsToTry) {
      const payload = audioBase64
        ? {
            model: modelName,
            input: [
              { type: "text", text: fullPrompt },
              { type: "audio", mime_type: audioMimeType || "audio/mp4", data: audioBase64 }
            ]
          }
        : {
            model: modelName,
            input: fullPrompt
          };

      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify(payload)
        });

        const rawText = await response.text();
        lastStatus = response.status;

        let parsed = {};
        try {
          parsed = rawText ? JSON.parse(rawText) : {};
        } catch (_) {
          parsed = { error: { message: rawText || "AI service request failed." } };
        }

        if (response.ok) {
          data = parsed;
          lastError = null;
          break;
        }

        lastError = parsed.error?.message || "AI service request failed.";
        const isBusy =
          response.status === 429 ||
          response.status === 503 ||
          /high demand/i.test(lastError);

        if (!isBusy) {
          return {
            statusCode: response.status,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: lastError })
          };
        }

        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }

      if (!lastError) break;
    }

    if (lastError) {
      return {
        statusCode: lastStatus,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Service is busy right now. Please try again in a moment." })
      };
    }

    let reply = "";
    if (typeof data?.output === "string") {
      reply = data.output;
    } else if (Array.isArray(data?.outputs)) {
      reply = data.outputs.map((o) => o.text || o.content || "").join("").trim();
    } else if (data?.candidates?.[0]?.content?.parts) {
      reply = data.candidates[0].content.parts.map((p) => p.text || "").join("").trim();
    } else {
      reply = data?.text || data?.response || "";
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: reply || "No response generated." })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message || "Function error" })
    };
  }
};
