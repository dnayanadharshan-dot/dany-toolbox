const DANY_KNOWLEDGE_BASE = [
  "Assist field officers with leasing, valuation queues, fixed deposits, and MO fuel allowance rules.",
  "Always respond clearly and concisely in the user's selected language.",
  "Do not mention Google, Gemini, or Central Finance PLC in responses.",
  "If a figure or policy detail is not in the provided knowledge base, say so instead of guessing."
].join("\n");

const danyState = {
  lang: "si-LK",
  history: [],
  lastReply: "",
  mediaRecorder: null,
  activeStream: null,
  audioChunks: [],
  isRecording: false,
  activeMimeType: "audio/mp4"
};

const modalEl = document.getElementById("danyModal");
const openBtn = document.getElementById("openDanyBtn");
const openMainBtn = document.getElementById("openDanyMainBtn");
const openFloatBtn = document.getElementById("openDanyFloatBtn");
const closeBtn = document.getElementById("closeDanyBtn");
const textForm = document.getElementById("danyTextForm");
const textInput = document.getElementById("danyTextInput");
const micBtn = document.getElementById("danyMicBtn");
const micStatusEl = document.getElementById("danyMicStatus");
const badgeEl = document.getElementById("danyStatusBadge");
const responseTextEl = document.getElementById("danyResponseText");
const replayBtn = document.getElementById("danyReplayBtn");
const langButtons = document.querySelectorAll(".dany-lang-btn");

function openDanyModal() {
  if (!modalEl) return;
  modalEl.classList.remove("hidden");
  modalEl.classList.add("flex");
  if (textInput) textInput.focus();
}

function closeDanyModal() {
  if (!modalEl) return;
  stopVoiceRecordingIfActive(true);
  stopSpeaking();
  modalEl.classList.add("hidden");
  modalEl.classList.remove("flex");
}

[openBtn, openMainBtn, openFloatBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", openDanyModal);
});

if (closeBtn) closeBtn.addEventListener("click", closeDanyModal);

if (modalEl) {
  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) closeDanyModal();
  });
}

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    danyState.lang = btn.dataset.lang || "si-LK";
    langButtons.forEach((b) => {
      b.className = "dany-lang-btn text-xs px-2.5 py-1 rounded-full bg-emerald-900/60 text-emerald-100 hover:bg-emerald-900 cursor-pointer";
    });
    btn.className = "dany-lang-btn text-xs px-2.5 py-1 rounded-full bg-white text-emerald-900 font-semibold cursor-pointer";
  });
});

function setResponseState(mode, text) {
  if (responseTextEl) responseTextEl.textContent = text;
  if (!badgeEl) return;

  if (mode === "thinking") {
    badgeEl.textContent = "Thinking...";
    badgeEl.className = "text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800";
  } else if (mode === "error") {
    badgeEl.textContent = "Error";
    badgeEl.className = "text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-100 text-red-700";
  } else {
    badgeEl.textContent = "Dany AI";
    badgeEl.className = "text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800";
  }
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function speakReply(text) {
  if (!("speechSynthesis" in window) || !text) return;
  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = danyState.lang;
  utterance.rate = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const prefix = danyState.lang.split("-")[0].toLowerCase();
  const matchedVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
  if (matchedVoice) utterance.voice = matchedVoice;

  window.speechSynthesis.speak(utterance);
}

if (replayBtn) {
  replayBtn.addEventListener("click", () => {
    if (danyState.lastReply) speakReply(danyState.lastReply);
  });
}

async function sendToDany({ message = "", audioBase64 = "", audioMimeType = "audio/mp4" }) {
  setResponseState("thinking", message ? `Checking: "${message}"` : "Processing voice...");
  if (replayBtn) replayBtn.disabled = true;

  try {
    const res = await fetch("/.netlify/functions/dany", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        audioBase64,
        audioMimeType,
        lang: danyState.lang,
        history: danyState.history.slice(-6),
        knowledgeBase: DANY_KNOWLEDGE_BASE
      })
    });

    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "Request failed.");
    }

    const reply = (data.reply || "No response generated.").trim();
    danyState.lastReply = reply;

    if (message) {
      danyState.history.push({ role: "user", parts: [{ text: message }] });
    }
    danyState.history.push({ role: "model", parts: [{ text: reply }] });

    setResponseState("ok", reply);
    if (replayBtn) replayBtn.disabled = false;
    speakReply(reply);
  } catch (err) {
    setResponseState("error", `Dany AI error: ${err.message || "Unable to connect."}`);
  }
}

if (textForm) {
  textForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = textInput ? textInput.value.trim() : "";
    if (!query) return;
    if (textInput) textInput.value = "";
    await sendToDany({ message: query });
  });
}

function pickSupportedMimeType() {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function cleanupStream() {
  if (danyState.activeStream) {
    danyState.activeStream.getTracks().forEach((track) => track.stop());
    danyState.activeStream = null;
  }
}

function resetMicUi() {
  if (micBtn) {
    micBtn.classList.remove("bg-rose-600", "pulse-ring");
    micBtn.classList.add("bg-emerald-700");
  }
  if (micStatusEl) micStatusEl.textContent = "Tap to speak";
}

async function startVoiceRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setResponseState("error", "Dany AI error: Microphone is not supported in this browser.");
    return;
  }

  stopSpeaking();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = pickSupportedMimeType();
  danyState.activeStream = stream;
  danyState.activeMimeType = mimeType || "audio/mp4";
  danyState.audioChunks = [];

  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType })
    : new MediaRecorder(stream);

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      danyState.audioChunks.push(event.data);
    }
  };

  recorder.onstop = async () => {
    const discard = Boolean(danyState.discardNextRecording);
    danyState.discardNextRecording = false;
    cleanupStream();
    resetMicUi();

    const blob = new Blob(danyState.audioChunks, { type: danyState.activeMimeType });
    danyState.audioChunks = [];
    danyState.mediaRecorder = null;

    if (discard || !blob.size) {
      if (!discard) {
        setResponseState("error", "Dany AI error: No voice audio captured.");
      }
      return;
    }

    if (micStatusEl) micStatusEl.textContent = "Sending voice...";
    const audioBase64 = await blobToBase64(blob);
    await sendToDany({
      message: "",
      audioBase64,
      audioMimeType: danyState.activeMimeType
    });
    resetMicUi();
  };

  danyState.mediaRecorder = recorder;
  danyState.discardNextRecording = false;
  danyState.isRecording = true;
  recorder.start();

  if (micBtn) {
    micBtn.classList.remove("bg-emerald-700");
    micBtn.classList.add("bg-rose-600", "pulse-ring");
  }
  if (micStatusEl) micStatusEl.textContent = "Recording... Tap mic again to send";
}

function stopVoiceRecordingIfActive(discard = false) {
  danyState.discardNextRecording = discard;
  if (danyState.mediaRecorder && danyState.isRecording) {
    danyState.isRecording = false;
    try {
      danyState.mediaRecorder.stop();
    } catch (_) {
      cleanupStream();
      resetMicUi();
    }
  } else {
    cleanupStream();
    resetMicUi();
  }
}

if (micBtn) {
  micBtn.addEventListener("click", async () => {
    try {
      if (!danyState.isRecording) {
        await startVoiceRecording();
      } else {
        stopVoiceRecordingIfActive(false);
      }
    } catch (err) {
      stopVoiceRecordingIfActive(true);
      setResponseState("error", `Dany AI error: ${err.message || "Microphone permission denied."}`);
    }
  });
}
