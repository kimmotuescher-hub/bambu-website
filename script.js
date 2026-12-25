/* ===== Bambu Landing Page – Interaktionen & Original-3D-Modell ===== */
const I18N = window.BambuI18N;
const t = (k, v) => I18N.t(k, v);
const INSTALLER_FILE = "Bambu Setup 1.1.0.exe"; // Datei in downloads/
const ANIMAL_IDS = ["panda", "pig", "cow", "sheep", "chicken", "fox", "cat", "pilz", "axolotl"];

/* ---------- Ambient-Motes ---------- */
(function buildMotes() {
  const box = document.getElementById("motes");
  if (!box) return;
  for (let i = 0; i < 28; i++) {
    const m = document.createElement("span");
    m.className = "mote";
    m.style.left = Math.random() * 100 + "%";
    m.style.top = 60 + Math.random() * 45 + "%";
    m.style.animationDuration = 12 + Math.random() * 14 + "s";
    m.style.animationDelay = -Math.random() * 20 + "s";
    m.style.opacity = 0.2 + Math.random() * 0.4;
    box.appendChild(m);
  }
})();

/* ---------- Scroll-Fortschritt ---------- */
(function scrollBar() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

/* ---------- Scroll-Reveal ---------- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ---------- Mobile-Menü ---------- */
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
menuToggle?.addEventListener("click", () => {
  const open = mobileMenu.hidden;
  mobileMenu.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "✕" : "☰";
  menuToggle.setAttribute("aria-label", t(open ? "nav.menuClose" : "nav.menuOpen"));
});
mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
  mobileMenu.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
  menuToggle.setAttribute("aria-label", t("nav.menuOpen"));
}));

/* ---------- Bambus Original-3D-Modell (Three.js) ---------- */
let heroViewer = null, animalViewer = null, selectedAnimal = 0;
(function initHero3D() {
  const canvas = document.getElementById("bambuCanvas");
  if (!canvas || !window.Bambu3D) return;
  const speechEl = document.getElementById("bambuSpeech");
  const songEl = document.getElementById("songTitle");
  const dockButtons = document.querySelectorAll(".dock-btn");
  let state = "idle", stateUntil = 0, songIdx = 0;

  function sayIdle() { if (speechEl) speechEl.textContent = t("stage.speechIdle"); }

  function setAction(action) {
    const map = { pet: "pet", dance: "dance", feed: "eat", sleep: "sleep" };
    heroViewer.go(map[action] || "pet", action === "sleep" ? 6 : 2.8);
    state = action;
    stateUntil = performance.now() + (action === "sleep" ? 6000 : 2800);
    dockButtons.forEach((b) => b.classList.toggle("active", b.dataset.action === action));
    const lines = t("stage.speech")[action];
    if (speechEl && lines) speechEl.textContent = lines[Math.floor(Math.random() * lines.length)];
    if (action === "dance" && songEl) {
      const songs = t("stage.songs");
      songIdx = (songIdx + 1) % songs.length;
      songEl.textContent = songs[songIdx];
    }
  }

  heroViewer = window.Bambu3D.createViewer(canvas, {
    animal: "panda",
    onClick: () => setAction("pet"),
    onSpin: () => { if (speechEl) speechEl.textContent = "Wheee! 🐼"; }
  });

  dockButtons.forEach((b) => b.addEventListener("click", () => setAction(b.dataset.action)));
  setInterval(() => {
    if (state !== "idle" || performance.now() < stateUntil || document.hidden) return;
    state = "idle";
    dockButtons.forEach((b) => b.classList.remove("active"));
    sayIdle();
  }, 250);
  document.addEventListener("bambu:lang", () => { if (state === "idle") sayIdle(); });
})();

/* ---------- Tiere (Original-3D-Modelle + Charaktere) ---------- */
(function renderAnimals() {
  const grid = document.getElementById("animalGrid");
  const detail = document.getElementById("animalDetail");
  const canvas = document.getElementById("animal3dCanvas");
  if (!grid || !detail) return;
  if (canvas && window.Bambu3D) {
    animalViewer = window.Bambu3D.createViewer(canvas, { animal: "panda" });
  }

  function select(i) {
    selectedAnimal = i;
    const list = t("animals.list");
    const a = list[i];
    grid.querySelectorAll(".animal-btn").forEach((b, idx) => {
      b.classList.toggle("active", idx === i);
      b.setAttribute("aria-selected", String(idx === i));
    });
    const actions = ["wave", "dance", "pet", "eat", "jump", "spin", "lookaround", "cheer", "wiggle"];
    if (animalViewer) { animalViewer.setAnimal(ANIMAL_IDS[i]); animalViewer.go(actions[i], 3); }
    detail.innerHTML = `
      <div class="animal-head"><div class="big-emoji">${a.emoji}</div>
        <div><h3>${a.name}</h3><div class="sub">${a.species} · ${t("animals.subLabel")}</div></div>
      </div>
      <p>${t("animals.detailText", { vibe: a.vibe, trait: a.trait, name: a.name })}</p>
      <div class="animal-facts">
        <div><span>${t("animals.food")}</span><strong>${a.food}</strong></div>
        <div><span>${t("animals.history")}</span><strong>${t("animals.historyVal")}</strong></div>
        <div><span>${t("animals.switch")}</span><strong>${t("animals.switchVal")}</strong></div>
      </div>`;
    detail.classList.remove("visible");
    requestAnimationFrame(() => detail.classList.add("visible"));
  }
  function rebuild() {
    grid.innerHTML = "";
    t("animals.list").forEach((a, i) => {
      const btn = document.createElement("button");
      btn.className = "animal-btn";
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.innerHTML = `<span class="emoji">${a.emoji}</span><strong>${a.name}</strong><small>${a.species}</small>`;
      btn.addEventListener("click", () => select(i));
      grid.appendChild(btn);
    });
    select(selectedAnimal);
  }
  rebuild();
  document.addEventListener("bambu:lang", rebuild);
})();

/* ---------- Interaktive Chat-Demo ---------- */
(function renderTerminal() {
  const log = document.getElementById("terminalLog");
  const sug = document.getElementById("terminalSuggestions");
  if (!log || !sug) return;

  function rebuild() {
    log.innerHTML = `<div class="line sys">${t("tools.sysLine")}</div>`;
    sug.innerHTML = "";
    const commands = t("tools.commands");
    function addLine(kind, text) {
      const div = document.createElement("div");
      div.className = "line " + kind;
      div.textContent = text;
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }
    function run(item) {
      addLine("user", item.cmd);
      setTimeout(() => addLine("bambu", item.reply), 220);
    }
    function chip(item, disableAfter) {
      const b = document.createElement("button");
      b.className = "cmd-chip";
      b.type = "button";
      b.textContent = "› " + item.cmd;
      b.addEventListener("click", () => { run(item); if (disableAfter) { b.disabled = true; b.style.opacity = ".45"; } });
      sug.appendChild(b);
    }
    commands.slice(0, 6).forEach((item) => chip(item, true));
    const more = document.createElement("button");
    more.className = "cmd-chip";
    more.type = "button";
    more.textContent = t("tools.more");
    more.addEventListener("click", () => {
      more.remove();
      commands.slice(6).forEach((item) => chip(item, false));
    });
    sug.appendChild(more);
  }
  rebuild();
  document.addEventListener("bambu:lang", rebuild);
})();

/* ---------- Werkzeug-Übersicht ---------- */
(function renderTools() {
  const grid = document.getElementById("toolGrid");
  if (!grid) return;
  function rebuild() {
    grid.innerHTML = "";
    t("tools.list").forEach((tool) => {
      const el = document.createElement("div");
      el.className = "tool-item";
      el.innerHTML = `<div class="t-icon">${tool.icon}</div><h4>${tool.title}</h4><p>${tool.text}</p>`;
      grid.appendChild(el);
    });
  }
  rebuild();
  document.addEventListener("bambu:lang", rebuild);
})();

/* ---------- Download-Button & Installer-Prüfung ---------- */
(function downloadLogic() {
  const btn = document.getElementById("downloadBtn");
  const modal = document.getElementById("installerModal");
  const close = document.getElementById("modalClose");
  const status = document.getElementById("downloadStatus");
  const sizeChip = document.getElementById("fileSizeChip");
  if (!btn) return;

  const link = "downloads/" + encodeURIComponent(INSTALLER_FILE);
  btn.href = link;
  btn.setAttribute("download", INSTALLER_FILE);

  close?.addEventListener("click", () => { modal.hidden = true; });
  modal?.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal) modal.hidden = true; });

  let missing = false;
  function setStatus() {
    if (!status) return;
    status.textContent = t(missing ? "download.statusMissing" : location.protocol.startsWith("http") ? "download.statusHttp" : "download.statusDirect");
    if (sizeChip) sizeChip.textContent = t("download.metaSize");
  }
  document.addEventListener("bambu:lang", setStatus);

  // Wenn über HTTP(S) geöffnet: prüfen, ob die Datei wirklich existiert
  if (location.protocol === "http:" || location.protocol === "https:") {
    fetch(link, { method: "HEAD" }).then((res) => {
      if (!res.ok) throw new Error("missing");
      const len = res.headers.get("content-length");
      if (len) window.__bambuSize = (Number(len) / 1048576).toFixed(1);
      setStatus();
    }).catch(() => {
      missing = true;
      btn.removeAttribute("download");
      btn.addEventListener("click", (e) => { e.preventDefault(); if (modal) modal.hidden = false; });
      setStatus();
    });
  }
  setStatus();
})();

/* ---------- Copy-Button ---------- */
document.getElementById("copyBtn")?.addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(btn.dataset.copy || "ollama pull gemma3:4b");
    btn.textContent = t("code.copied");
    setTimeout(() => { btn.textContent = t("code.copy"); }, 1800);
  } catch {
    btn.textContent = t("code.manual");
  }
});
