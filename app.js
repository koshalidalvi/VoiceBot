const statusBox = document.querySelector("#status");
const statusText = document.querySelector("#statusText");
const transcript = document.querySelector("#transcript");
const recordBtn = document.querySelector("#recordBtn");
const recordLabel = document.querySelector("#recordLabel");
const sendBtn = document.querySelector("#sendBtn");
const resetBtn = document.querySelector("#resetBtn");
const messageInput = document.querySelector("#messageInput");
const hint = document.querySelector("#hint");

let recognition = null;
let isRecording = false;
let isBusy = false;
let conversation = [];

function setStatus(state, message) {
  statusBox.dataset.state = state;
  statusText.textContent = message;
}

function addBubble(role, text) {
  const article = document.createElement("article");
  article.className = `bubble ${role === "assistant" ? "duck-bubble" : "user-bubble"}`;
  const label = document.createElement("span");
  label.className = "speaker";
  label.textContent = role === "assistant" ? "PIP" : "YOU";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  article.append(label, paragraph);
  transcript.append(article);
  transcript.scrollTop = transcript.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    setStatus("idle", "Reply ready — speech playback isn't supported here.");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 1.08;
  utterance.pitch = 1.22;
  utterance.onstart = () => setStatus("speaking", "Pip is quacking…");
  utterance.onend = () => setStatus("idle", "Your turn, featherless friend.");
  utterance.onerror = () => setStatus("idle", "Reply ready. Your browser couldn't play the voice.");
  window.speechSynthesis.speak(utterance);
}

async function sendMessage(rawText) {
  const message = rawText.trim();
  if (!message || isBusy) return;
  if (message.length > 2000) {
    setStatus("error", "Keep messages under 2,000 characters.");
    return;
  }

  isBusy = true;
  sendBtn.disabled = true;
  recordBtn.disabled = true;
  addBubble("user", message);
  messageInput.value = "";
  setStatus("processing", "Pip is thinking…");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: conversation })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Server error (${response.status}).`);
    if (!data.reply || typeof data.reply !== "string") throw new Error("The server returned an empty reply.");

    conversation.push({ role: "user", content: message });
    conversation.push({ role: "assistant", content: data.reply });
    conversation = conversation.slice(-12);
    addBubble("assistant", data.reply);
    speak(data.reply);
  } catch (error) {
    setStatus("error", error.message || "Couldn't reach Pip. Check your connection.");
    addBubble("assistant", "Ruffle my feathers! I couldn't reach my brain just now. Try again in a moment.");
  } finally {
    isBusy = false;
    sendBtn.disabled = false;
    recordBtn.disabled = false;
  }
}

function createRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const instance = new SpeechRecognition();
  instance.lang = "en-US";
  instance.continuous = false;
  instance.interimResults = false;
  instance.maxAlternatives = 1;

  instance.onstart = () => {
    isRecording = true;
    recordBtn.classList.add("recording");
    recordLabel.textContent = "Listening…";
    setStatus("recording", "I'm all ears. Well, both of them.");
  };
  instance.onresult = (event) => {
    const text = event.results?.[0]?.[0]?.transcript || "";
    if (text.trim()) sendMessage(text);
    else setStatus("idle", "Didn't catch that. Give it another go.");
  };
  instance.onerror = (event) => {
    const messages = {
      "not-allowed": "Microphone permission was denied. Allow it in your browser's site settings.",
      "no-speech": "No speech detected. Try speaking a little louder.",
      "audio-capture": "No microphone was found. Check your device input.",
      "network": "Speech recognition needs a network connection in this browser."
    };
    setStatus("error", messages[event.error] || `Speech recognition error: ${event.error}`);
  };
  instance.onend = () => {
    isRecording = false;
    recordBtn.classList.remove("recording");
    recordLabel.textContent = "Talk to Pip";
    if (!isBusy && statusBox.dataset.state === "recording") setStatus("idle", "Listening finished.");
  };
  return instance;
}

recognition = createRecognition();

recordBtn.addEventListener("click", () => {
  if (isBusy) return;
  if (!recognition) {
    setStatus("error", "Voice input isn't supported in this browser. Try a recent Chrome or Edge, or type below.");
    return;
  }
  if (isRecording) recognition.stop();
  else {
    try {
      window.speechSynthesis?.cancel();
      recognition.start();
    } catch {
      setStatus("error", "Couldn't start the microphone. Wait a moment and try again.");
    }
  }
});

sendBtn.addEventListener("click", () => sendMessage(messageInput.value));
messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage(messageInput.value);
});

resetBtn.addEventListener("click", () => {
  if (isRecording) recognition?.stop();
  window.speechSynthesis?.cancel();
  conversation = [];
  transcript.replaceChildren();
  addBubble("assistant", "Fresh pond, fresh start! What are we talking about now?");
  setStatus("idle", "Chat reset. Your move!");
});

async function initialise() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error();
    setStatus("idle", recognition ? "Ready. Tap the mic or type below." : "Typing works. Voice input isn't supported in this browser.");
    if (!recognition) hint.textContent = "Your browser doesn't support SpeechRecognition. Use typing, or open this app in a recent Chrome or Edge.";
  } catch {
    setStatus("error", "Can't reach the server. Check that npm start is running.");
  }
}
initialise();
