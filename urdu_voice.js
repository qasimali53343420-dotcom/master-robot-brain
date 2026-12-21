function setVoiceStatus(msg) {
  const el = document.getElementById("urdu-voice-status");
  if (el) el.textContent = "Status: " + msg;
}

function getUrduVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices() || [];
  return (
    voices.find(v => /ur(-|_|$)/i.test(v.lang)) ||
    voices.find(v => /urdu/i.test(v.name)) ||
    null
  );
}

function speakUrduText(text) {
  if (!("speechSynthesis" in window)) {
    setVoiceStatus("Is browser mein speechSynthesis support nahi hai.");
    return;
  }
  const clean = (text || "").trim();
  if (!clean) {
    setVoiceStatus("Bolne ke liye koi text nahi hai.");
    return;
  }
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  const urduVoice = getUrduVoice();
  if (urduVoice) {
    utter.voice = urduVoice;
    utter.lang = urduVoice.lang;
  } else {
    utter.lang = "ur-PK";
  }
  utter.onstart = () => setVoiceStatus("Urdu mein bol raha hai...");
  utter.onend = () => setVoiceStatus("Mukammal.");
  utter.onerror = () => setVoiceStatus("Is phone mein Urdu TTS voice shayad installed nahi hai.");
  speechSynthesis.speak(utter);
}

function stopUrduSpeech() {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    setVoiceStatus("Rok diya gaya.");
  }
}

function startUrduListening() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    setVoiceStatus("Is browser mein mic speech recognition support nahi hai.");
    return;
  }
  const rec = new SpeechRec();
  rec.lang = "ur-PK";
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  setVoiceStatus("Sun raha hai... Urdu mein bolein.");
  rec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    const box = document.getElementById("urdu-voice-text");
    if (box) box.value = transcript;
    setVoiceStatus("Command sun li gayi.");

    const routerInput = document.querySelector('input[placeholder*="Command likhein"]');
    if (routerInput) {
      routerInput.value = transcript;
      routerInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };
  rec.onerror = (e) => setVoiceStatus("Mic error: " + (e.error || "permission/network issue"));
  rec.onend = () => {
    const st = document.getElementById("urdu-voice-status");
    if (st && st.textContent.includes("Sun raha hai")) {
      setVoiceStatus("Listening band ho gayi.");
    }
  };
  rec.start();
}

function speakSelectedOrLatest() {
  const box = document.getElementById("urdu-voice-text");
  if (box && box.value.trim()) {
    speakUrduText(box.value);
    return;
  }
  const firstCard = document.querySelector("#commands-list h3, .card h3");
  if (firstCard && firstCard.textContent.trim()) {
    box.value = firstCard.textContent.trim();
    speakUrduText(box.value);
  } else {
    speakUrduText("ماسٹر روبوٹ تیار ہے۔");
  }
}

if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => getUrduVoice();
}
