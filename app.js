const letters = [
  { letter: "M", name: "eme", example: "mamá", emoji: "👩", hint: "Junta los labios y deja salir el sonido: mmmm." },
  { letter: "P", name: "pe", example: "pato", emoji: "🦆", hint: "Junta los labios y suelta el aire suavemente: p." },
  { letter: "S", name: "ese", example: "sol", emoji: "☀️", hint: "Haz un sonido largo y suave: ssss." },
  { letter: "L", name: "ele", example: "luna", emoji: "🌙", hint: "Apoya la lengua detrás de los dientes: l." },
  { letter: "T", name: "te", example: "taza", emoji: "☕", hint: "La lengua toca detrás de los dientes: t." }
];
const syllables = [
  { shown: "MA", breakdown: "M + A = MA", hint: "Mmmm… aaaa… MA." },
  { shown: "PA", breakdown: "P + A = PA", hint: "P… A… PA." },
  { shown: "SA", breakdown: "S + A = SA", hint: "Ssss… aaaa… SA." },
  { shown: "LA", breakdown: "L + A = LA", hint: "L… A… LA." }
];
const words = [
  { word: "MAMÁ", parts: ["MA", "MÁ"], emoji: "👩" },
  { word: "PATO", parts: ["PA", "TO"], emoji: "🦆" },
  { word: "LUNA", parts: ["LU", "NA"], emoji: "🌙" },
  { word: "MESA", parts: ["ME", "SA"], emoji: "🪑" }
];
let letterIndex = 0, syllableIndex = 0, wordIndex = 0, selected = [];
let audioEnabled = false;

const $ = id => document.getElementById(id);
function speak(text) {
  if (!audioEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-CL"; utterance.rate = 0.78; utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}
function renderLetter() {
  const item = letters[letterIndex];
  $("letter-display").textContent = item.letter;
  $("letter-name").textContent = item.name;
  $("letter-example").textContent = item.example;
  $("letter-example").previousElementSibling.textContent = item.emoji;
  $("letter-hint").textContent = item.hint;
  $("letter-count").textContent = `${letterIndex + 1} de ${letters.length}`;
  $("letter-prev").disabled = letterIndex === 0;
  $("letter-next").textContent = letterIndex === letters.length - 1 ? "Volver al inicio" : "Siguiente letra";
}
function renderSyllable() {
  const item = syllables[syllableIndex];
  $("syllable-display").textContent = item.shown;
  $("syllable-breakdown").textContent = item.breakdown;
  $("syllable-hint").textContent = item.hint;
  $("syllable-count").textContent = `${syllableIndex + 1} de ${syllables.length}`;
  $("syllable-prev").disabled = syllableIndex === 0;
  $("syllable-next").textContent = syllableIndex === syllables.length - 1 ? "Volver al inicio" : "Siguiente sílaba";
}
function renderWord() {
  const item = words[wordIndex];
  selected = [];
  $("word-picture").textContent = item.emoji;
  $("word-feedback").textContent = "Selecciona las sílabas en el orden correcto.";
  $("word-count").textContent = `${wordIndex + 1} de ${words.length}`;
  $("word-prev").disabled = wordIndex === 0;
  $("word-next").textContent = wordIndex === words.length - 1 ? "Volver al inicio" : "Siguiente palabra";
  drawWordPieces();
}
function drawWordPieces() {
  const item = words[wordIndex];
  const slots = $("answer-slots"), bank = $("piece-bank");
  slots.replaceChildren(); bank.replaceChildren();
  item.parts.forEach((part, i) => {
    const slot = document.createElement("button");
    slot.className = "syllable-piece"; slot.type = "button";
    slot.textContent = selected[i] ?? "＋";
    slot.setAttribute("aria-label", selected[i] ? `Quitar ${selected[i]}` : `Espacio ${i+1}, vacío`);
    slot.addEventListener("click", () => { if (selected[i]) { selected.splice(i, 1); drawWordPieces(); } });
    slots.append(slot);
  });
  const shuffled = [...item.parts].sort((a,b) => a.localeCompare(b)); // predictable order helps early learners
  shuffled.forEach(part => {
    const used = selected.filter(x => x === part).length;
    const available = item.parts.filter(x => x === part).length;
    if (used >= available) return;
    const btn = document.createElement("button");
    btn.className = "syllable-piece"; btn.type = "button"; btn.textContent = part;
    btn.addEventListener("click", () => {
      if (selected.length < item.parts.length) { selected.push(part); drawWordPieces(); }
    });
    bank.append(btn);
  });
}
function setView(view) {
  ["letters","syllables","words"].forEach(name => {
    const active = name === view;
    $(`${name}-view`).hidden = !active;
    const tab = document.querySelector(`[data-view="${name}"]`);
    tab.classList.toggle("active", active); tab.setAttribute("aria-pressed", String(active));
  });
}
document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => setView(tab.dataset.view)));
$("letter-prev").addEventListener("click", () => { letterIndex = Math.max(0, letterIndex-1); renderLetter(); });
$("letter-next").addEventListener("click", () => { letterIndex = (letterIndex+1) % letters.length; renderLetter(); });
$("letter-sound").addEventListener("click", () => speak(`${letters[letterIndex].letter}. ${letters[letterIndex].example}`));
$("syllable-prev").addEventListener("click", () => { syllableIndex = Math.max(0, syllableIndex-1); renderSyllable(); });
$("syllable-next").addEventListener("click", () => { syllableIndex = (syllableIndex+1) % syllables.length; renderSyllable(); });
$("syllable-sound").addEventListener("click", () => speak(syllables[syllableIndex].shown));
$("word-prev").addEventListener("click", () => { wordIndex = Math.max(0, wordIndex-1); renderWord(); });
$("word-next").addEventListener("click", () => { wordIndex = (wordIndex+1) % words.length; renderWord(); });
$("word-reset").addEventListener("click", renderWord);
$("word-check").addEventListener("click", () => {
  const correct = selected.join("") === words[wordIndex].word;
  $("word-feedback").textContent = correct ? "¡Lo lograste! Formaste la palabra. 🌱" : "Aún no. Prueba otra combinación o vuelve a empezar.";
  if (correct) speak("Muy bien. " + words[wordIndex].word);
});
$("settings-toggle").addEventListener("click", () => {
  const panel = $("settings"), open = panel.hidden;
  panel.hidden = !open; $("settings-toggle").setAttribute("aria-expanded", String(open));
});
$("motion-setting").addEventListener("change", e => document.body.classList.toggle("reduce-motion", e.target.value === "reduced"));
$("text-setting").addEventListener("change", e => {
  document.body.classList.remove("text-large", "text-xlarge");
  if (e.target.value === "large") document.body.classList.add("text-large");
  if (e.target.value === "xlarge") document.body.classList.add("text-xlarge");
});
$("sound-setting").addEventListener("change", e => { audioEnabled = e.target.checked; });
renderLetter(); renderSyllable(); renderWord();
