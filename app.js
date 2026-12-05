const TRAINS = {
  "22535": { nameHi: "बनारस सुपरफास्ट एक्सप्रेस", nameEn: "Banaras Superfast Express", fromHi: "रामेश्वरम", fromEn: "Rameswaram", toHi: "बनारस", toEn: "Banaras", via: ["तिरुचिरापल्ली जंक्शन", "विजयवाड़ा जंक्शन", "वारंगल", "नागपुर जंक्शन"] },
  "12951": { nameHi: "मुंबई - नई दिल्ली तेजस राजधानी एक्सप्रेस", nameEn: "Mumbai - New Delhi Tejas Rajdhani Express", fromHi: "मुंबई सेंट्रल", fromEn: "Mumbai Central", toHi: "नई दिल्ली", toEn: "New Delhi", via: ["सूरत", "वडोदरा जंक्शन", "रतलाम", "कोटा जंक्शन"] },
  "12301": { nameHi: "हावड़ा - नई दिल्ली राजधानी एक्सप्रेस", nameEn: "Howrah - New Delhi Rajdhani Express", fromHi: "हावड़ा जंक्शन", fromEn: "Howrah Junction", toHi: "नई दिल्ली", toEn: "New Delhi", via: ["धनबाद जंक्शन", "गया जंक्शन", "पं. दीन दयाल उपाध्याय जंक्शन", "प्रयागराज जंक्शन"] },
  "12002": { nameHi: "रानी कमलापति शताब्दी एक्सप्रेस", nameEn: "Rani Kamalapati Shatabdi Express", fromHi: "नई दिल्ली", fromEn: "New Delhi", toHi: "रानी कमलापति", toEn: "Rani Kamalapati", via: ["आगरा कैंट", "ग्वालियर जंक्शन", "वीरांगना लक्ष्मीबाई झांसी", "ललितपुर"] },
  "12423": { nameHi: "डिब्रूगढ़ राजधानी एक्सप्रेस", nameEn: "Dibrugarh Rajdhani Express", fromHi: "डिब्रूगढ़", fromEn: "Dibrugarh", toHi: "नई दिल्ली", toEn: "New Delhi", via: ["गुवाहाटी", "न्यू जलपाईगुड़ी", "बरौनी जंक्शन", "कानपुर सेंट्रल"] }
};
const TYPES = [
  { id: "on_platform", icon: "📍", hi: "प्लेटफॉर्म पर खड़ी है", en: "Is On Platform" },
  { id: "arriving", icon: "🚆", hi: "आ रही है", en: "Arriving" },
  { id: "departing", icon: "➡️", hi: "रवाना हो रही है", en: "Departing" },
  { id: "late", icon: "⏱️", hi: "देरी से चल रही है", en: "Running Late" },
  { id: "cancelled", icon: "🚫", hi: "रद्द कर दी गई है", en: "Cancelled" },
  { id: "coach", icon: "🚃", hi: "कोच पोजीशन", en: "Coach Position" }
];
let state = { num: "22535", nameHi: TRAINS["22535"].nameHi, nameEn: TRAINS["22535"].nameEn, fromHi: TRAINS["22535"].fromHi, fromEn: TRAINS["22535"].fromEn, toHi: TRAINS["22535"].toHi, toEn: TRAINS["22535"].toEn, via: [...TRAINS["22535"].via], type: "arriving", lang: "hi", pf: 1, delay: 45, announceVia: true };
const $ = (id) => document.getElementById(id);
const eqBars = $("eqBars");
for (let i = 0; i < 36; i++) { const b = document.createElement("div"); b.className = "eq-bar"; b.style.animationDelay = (i * 0.04) + "s"; eqBars.appendChild(b); }
const presetRow = $("presetRow");
Object.keys(TRAINS).forEach((num) => { const btn = document.createElement("button"); btn.className = "preset-chip" + (num === state.num ? " active" : ""); btn.textContent = num + " • " + TRAINS[num].toHi; btn.onclick = () => selectPreset(num); presetRow.appendChild(btn); });
function selectPreset(num) { const t = TRAINS[num]; state.num = num; state.nameHi = t.nameHi; state.nameEn = t.nameEn; state.fromHi = t.fromHi; state.fromEn = t.fromEn; state.toHi = t.toHi; state.toEn = t.toEn; state.via = [...t.via]; $("trainNumInput").value = num; syncInputs(); render(); }
const typeGrid = $("typeGrid");
TYPES.forEach((tp) => { const btn = document.createElement("button"); btn.className = "type-btn" + (tp.id === state.type ? " active" : ""); btn.innerHTML = `<span class="type-icon">${tp.icon}</span><span class="type-hi">${tp.hi}</span><span class="type-en">${tp.en}</span>`; btn.onclick = () => { state.type = tp.id; render(); }; btn.dataset.type = tp.id; typeGrid.appendChild(btn); });
const pfRow = $("pfRow");
for (let p = 1; p <= 8; p++) { const btn = document.createElement("button"); btn.className = "pf-btn" + (p === state.pf ? " active" : ""); btn.textContent = p; btn.onclick = () => { state.pf = p; render(); }; btn.dataset.pf = p; pfRow.appendChild(btn); }
document.querySelectorAll(".lang-btn").forEach((btn) => { btn.onclick = () => { state.lang = btn.dataset.lang; render(); }; });
function syncInputs() { $("trainNameHiInput").value = state.nameHi; $("trainNameEnInput").value = state.nameEn; $("fromHiInput").value = state.fromHi; $("toHiInput").value = state.toHi; }
syncInputs();
$("trainNumInput").oninput = (e) => { const val = e.target.value.trim(); state.num = val || "00000"; if (TRAINS[val]) selectPreset(val); else render(); };
$("trainNameHiInput").oninput = (e) => { state.nameHi = e.target.value; render(); };
$("trainNameEnInput").oninput = (e) => { state.nameEn = e.target.value; render(); };
$("fromHiInput").oninput = (e) => { state.fromHi = e.target.value; state.fromEn = e.target.value; render(); };
$("toHiInput").oninput = (e) => { state.toHi = e.target.value; state.toEn = e.target.value; render(); };
$("delayInput").oninput = (e) => { state.delay = Math.max(5, parseInt(e.target.value || "30", 10)); render(); };
$("viaToggle").onchange = (e) => { state.announceVia = e.target.checked; render(); };
$("addViaBtn").onclick = () => { state.via.push("नया स्टेशन"); render(); };
function renderViaList() {
  const box = $("viaList"); box.innerHTML = "";
  state.via.forEach((st, idx) => {
    const row = document.createElement("div"); row.className = "via-item";
    const inp = document.createElement("input"); inp.value = st;
    inp.oninput = (e) => { state.via[idx] = e.target.value; updateTranscriptOnly(); };
    const del = document.createElement("button"); del.className = "via-del"; del.textContent = "×";
    del.onclick = () => { state.via.splice(idx, 1); render(); };
    row.appendChild(inp); row.appendChild(del); box.appendChild(row);
  });
}
function spacedDigits(num) { return String(num).split("").join(" "); }
function buildTexts() {
  const viaClean = state.via.map(s => s.trim()).filter(Boolean);
  const viaHi = (state.announceVia && viaClean.length) ? ` वाया ${viaClean.join(", ")} होकर` : "";
  const viaEn = (state.announceVia && viaClean.length) ? ` via ${viaClean.join(", ")}` : "";
  const numSpoken = spacedDigits(state.num);
  let hi = "", en = "", boardText = "";
  switch (state.type) {
    case "on_platform":
      hi = `यात्रीगण कृपया ध्यान दें! गाड़ी संख्या ${numSpoken}, ${state.fromHi} से चलकर${viaHi} ${state.toHi} को जाने वाली ${state.nameHi}, प्लेटफॉर्म नंबर ${state.pf} पर खड़ी है।`;
      en = `May I have your attention please! Train number ${numSpoken}, ${state.nameEn}, from ${state.fromEn} to ${state.toEn}${viaEn}, is standing on platform number ${state.pf}.`;
      boardText = `प्लेटफॉर्म पर • PF ${state.pf}`; break;
    case "arriving":
      hi = `यात्रीगण कृपया ध्यान दें! गाड़ी संख्या ${numSpoken}, ${state.fromHi} से चलकर${viaHi} ${state.toHi} को जाने वाली ${state.nameHi}, कुछ ही समय में प्लेटफॉर्म नंबर ${state.pf} पर आ रही है। कृपया पीली रेखा के पीछे खड़े रहें।`;
      en = `May I have your attention please! Train number ${numSpoken}, ${state.nameEn}, from ${state.fromEn} to ${state.toEn}${viaEn}, is arriving shortly on platform number ${state.pf}. Please stand behind the yellow line.`;
      boardText = `आगमन • ARRIVING PF ${state.pf}`; break;
    case "departing":
      hi = `यात्रीगण कृपया ध्यान दें! प्लेटफॉर्म नंबर ${state.pf} पर खड़ी गाड़ी संख्या ${numSpoken}, ${state.fromHi} से${viaHi} ${state.toHi} जाने वाली ${state.nameHi}, अब से कुछ ही देर में प्रस्थान करने वाली है।`;
      en = `May I have your attention please! Train number ${numSpoken}, ${state.nameEn}, standing on platform number ${state.pf} for ${state.toEn}${viaEn}, is ready to depart shortly.`;
      boardText = `प्रस्थान • DEPARTING PF ${state.pf}`; break;
    case "late":
      hi = `यात्रीगण कृपया ध्यान दें! गाड़ी संख्या ${numSpoken}, ${state.fromHi} से ${state.toHi} जाने वाली ${state.nameHi}, अपने निर्धारित समय से ${state.delay} मिनट की देरी से चल रही है और प्लेटफॉर्म नंबर ${state.pf} पर आएगी। असुविधा के लिए हमें खेद है।`;
      en = `May I have your attention please! Train number ${numSpoken}, ${state.nameEn}, from ${state.fromEn} to ${state.toEn}, is running late by ${state.delay} minutes and will arrive on platform number ${state.pf}. Inconvenience is regretted.`;
      boardText = `देरी ${state.delay}m • LATE PF ${state.pf}`; break;
    case "cancelled":
      hi = `यात्रीगण कृपया ध्यान दें! गाड़ी संख्या ${numSpoken}, ${state.fromHi} से ${state.toHi} जाने वाली ${state.nameHi}, आज के लिए रद्द कर दी गई है। असुविधा के लिए हमें खेद है।`;
      en = `May I have your attention please! Train number ${numSpoken}, ${state.nameEn}, from ${state.fromEn} to ${state.toEn}, is cancelled for today. Inconvenience is regretted.`;
      boardText = `रद्द • CANCELLED`; break;
    case "coach":
      hi = `यात्रीगण कृपया ध्यान दें! प्लेटफॉर्म नंबर ${state.pf} पर आने वाली गाड़ी संख्या ${numSpoken}, ${state.nameHi} की कोच पोजीशन इंजन के बाद: GEN, S1, S2, S3, B1, B2, B3, A1, H1 और SLR है।`;
      en = `May I have your attention please! Coach position of train number ${numSpoken}, ${state.nameEn}, on platform number ${state.pf} from engine is: GEN, S1, S2, S3, B1, B2, B3, A1, H1, SLR.`;
      boardText = `कोच पोजीशन • PF ${state.pf}`; break;
  }
  return { hi, en, boardText };
}
function updateTranscriptOnly() { const { hi, en, boardText } = buildTexts(); $("transcriptHi").textContent = hi; $("transcriptEn").textContent = en; $("pfBoard").textContent = boardText; }
function render() {
  document.querySelectorAll(".preset-chip").forEach(c => c.classList.toggle("active", c.textContent.startsWith(state.num + " ")));
  document.querySelectorAll(".type-btn").forEach(b => b.classList.toggle("active", b.dataset.type === state.type));
  document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === state.lang));
  document.querySelectorAll(".pf-btn").forEach(b => b.classList.toggle("active", parseInt(b.dataset.pf, 10) === state.pf));
  $("delayRow").style.display = state.type === "late" ? "block" : "none";
  const viaClean = state.via.map(s => s.trim()).filter(Boolean);
  $("routeMetaText").textContent = `${state.num} - ${state.fromHi} → ${state.toHi}${viaClean.length ? " • वाया: " + viaClean.join(", ") : ""} • ${state.nameHi}`;
  $("epFrom").textContent = state.fromHi; $("epTo").textContent = state.toHi;
  renderViaList();
  const { hi, en, boardText } = buildTexts();
  $("transcriptHi").textContent = hi; $("transcriptEn").textContent = en;
  const tp = TYPES.find(t => t.id === state.type);
  $("nowTitle").textContent = `${state.num} ${state.nameHi} • ${tp.hi}`;
  $("locoNum").textContent = state.num; $("coachBoard1").textContent = `${state.num} ${state.nameHi}`; $("coachBoard2").textContent = `${state.fromHi} → ${state.toHi}`;
  $("ledNum").textContent = state.num; $("ledName").textContent = state.nameHi; $("ledRoute").textContent = `${state.fromHi} → ${state.toHi}`; $("ledPf").textContent = `PF ${state.pf}`;
  const pfBoard = $("pfBoard"); pfBoard.textContent = boardText;
  pfBoard.className = "pf-board" + (state.type === "cancelled" ? " cancelled" : state.type === "late" ? " late" : "");
  $("trainUnit").className = "train-unit " + (state.type === "arriving" ? "arriving" : state.type === "departing" ? "departing" : state.type === "cancelled" ? "cancelled" : "");
}
function updateClock() { const ist = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })); $("clockBox").textContent = `${String(ist.getHours()).padStart(2,"0")}:${String(ist.getMinutes()).padStart(2,"0")}`; }
updateClock(); setInterval(updateClock, 15000);
function playRailwayChime() {
  return new Promise((resolve) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      [659.25, 523.25, 587.33, 392.00].forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.24);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.24);
        gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + i * 0.24 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.24 + 0.35);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.24); osc.stop(ctx.currentTime + i * 0.24 + 0.38);
      });
      setTimeout(resolve, 1100);
    } catch (e) { resolve(); }
  });
}
function speakText(text, langCode) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = langCode; utt.rate = 0.94; utt.pitch = 1.02;
    const match = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(langCode.split("-")[0]));
    if (match) utt.voice = match;
    utt.onend = resolve; utt.onerror = resolve;
    window.speechSynthesis.speak(utt);
  });
}
async function playAnnouncement() {
  stopAnnouncement(); eqBars.classList.add("speaking");
  await playRailwayChime();
  const { hi, en } = buildTexts();
  if (state.lang === "hi") await speakText(hi, "hi-IN");
  else if (state.lang === "en") await speakText(en, "en-IN");
  else { await speakText(hi, "hi-IN"); await speakText(en, "en-IN"); }
  eqBars.classList.remove("speaking");
}
function stopAnnouncement() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); eqBars.classList.remove("speaking"); }
if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
$("playBtn").onclick = playAnnouncement; $("stopBtn").onclick = stopAnnouncement;
render();