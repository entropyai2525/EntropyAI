// ====== EDIT THIS ======
const WHATSAPP_NUMBER = "917039786920"; // country code + number, digits only
const EMAIL = "hello.entropyai@gmail.com"; // the contact form sends here (also written in index.html)
// =======================

const wa = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const ref = new URLSearchParams(location.search).get("ref");
const refNote = ref ? ` (via ${ref})` : "";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = wa(`Hi EntropyAI, I'd like to discuss a project.${refNote}`);
  a.target = "_blank";
  a.rel = "noopener";
});

document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Hi EntropyAI, I'm ${f.get("name")}` + (f.get("business") ? ` from ${f.get("business")}` : "") +
    `.\nI need: ${f.get("kind")} (timeline: ${f.get("when")})` +
    (f.get("need") ? `\nDetails: ${f.get("need")}` : "") + refNote;
  const subject = `${f.get("kind")} enquiry from ${f.get("name")}`;
  const su = encodeURIComponent(subject);
  const body = encodeURIComponent(msg.replace(/\n/g, "\r\n")); // mail apps expect CRLF line breaks
  // phones open their mail app; desktops often have none set up for mailto, so they get Gmail in a new tab
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) location.href = `mailto:${EMAIL}?subject=${su}&body=${body}`;
  else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${su}&body=${body}`, "_blank", "noopener");
});


// ---- Intro: name written letter by letter. Under 2s, once per visit, click or key to skip.
let introDelay = 0;
(function () {
  let seen = false;
  try { seen = sessionStorage.getItem("intro") === "1"; sessionStorage.setItem("intro", "1"); } catch (_) {}
  if (calm || seen || location.hash) return;
  const el = document.createElement("div");
  el.className = "intro";
  el.innerHTML = `<div class="name" aria-label="EntropyAI">${[..."EntropyAI"].map((c, i) =>
    `<b class="${i > 6 ? "ai" : ""}" style="animation-delay:${i * 0.085}s" aria-hidden="true">${c}</b>`).join("")}</div><small>click to skip</small>`;
  document.body.appendChild(el);
  introDelay = 1500;
  const done = () => { el.classList.add("gone"); setTimeout(() => el.remove(), 600); removeEventListener("keydown", done); removeEventListener("wheel", done); };
  el.addEventListener("click", done);
  addEventListener("keydown", done); addEventListener("wheel", done, { passive: true });
  setTimeout(done, 1500);
})();

// ---- Hero: dots gather into the logo, headline letters snap into place. The cursor scatters both.
(function () {
  const frame = document.getElementById("hero"), canvas = document.getElementById("dots"), ctx = canvas.getContext("2d");
  const h1 = frame.querySelector("h1");
  const rnd = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0, mx = -999, my = -999, down = false, visible = true, dots = [], dot = 4;

  // wrap every headline letter in its own span (words stay unbroken; screen readers get the plain sentence)
  h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
  const letters = [];
  h1.querySelectorAll(":scope>span").forEach((line) => {
    const node = line.firstChild, frag = document.createDocumentFragment();
    node.textContent.trim().split(/\s+/).forEach((word) => {
      const wordEl = document.createElement("span"); wordEl.className = "w"; wordEl.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const el = document.createElement("span"); el.className = "ch"; el.textContent = ch; wordEl.appendChild(el);
        letters.push({ el, x: calm ? 0 : rnd(-220, 220), y: calm ? 0 : rnd(-150, 150), r: calm ? 0 : rnd(-100, 100), vx: 0, vy: 0 });
      });
      frag.append(wordEl, " ");
    });
    line.replaceChild(frag, node);
  });
  const place = (l) => (l.el.style.transform = l.x || l.y || l.r ? `translate(${l.x}px,${l.y}px) rotate(${l.r}deg)` : "");
  letters.forEach(place);

  const img = new Image();
  function build() { // sample the logo into a grid of coloured dots
    const d = Math.min(devicePixelRatio || 1, 2);
    w = frame.clientWidth; h = frame.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!img.naturalWidth) return;
    const wide = w > 880;
    const size = wide ? Math.min(h * .8, w * .36) : Math.min(250, w * .62);
    const lw = size * img.naturalWidth / img.naturalHeight, cx = wide ? w * .74 : w / 2, cy = wide ? h / 2 : 30 + size / 2;
    const step = wide ? 7 : 5; dot = step * .72;
    const off = document.createElement("canvas");
    off.width = Math.round(lw / step); off.height = Math.round(size / step);
    const o = off.getContext("2d", { willReadFrequently: true });
    o.drawImage(img, 0, 0, off.width, off.height);
    const px = o.getImageData(0, 0, off.width, off.height).data, old = dots;
    dots = [];
    for (let y = 0; y < off.height; y++) for (let x = 0; x < off.width; x++) {
      const k = (y * off.width + x) * 4;
      if (px[k + 3] < 110) continue;
      const tx = cx - lw / 2 + x * step, ty = cy - size / 2 + y * step, prev = old[dots.length];
      dots.push({
        tx, ty, x: calm ? tx : prev ? prev.x : rnd(0, w), y: calm ? ty : prev ? prev.y : rnd(0, h), vx: 0, vy: 0,
        // brightened so the navy parts stay visible on the dark background
        col: `rgb(${Math.min(255, px[k] * 1.25 + 20)},${Math.min(255, px[k + 1] * 1.25 + 20)},${Math.min(255, px[k + 2] * 1.25 + 30)})`,
      });
    }
    if (calm) paint(false);
  }
  function paint(pull) {
    ctx.clearRect(0, 0, w, h);
    const R = down ? 220 : 100;
    for (const p of dots) {
      if (!calm) {
        if (pull) { p.vx += (p.tx - p.x) * .012; p.vy += (p.ty - p.y) * .012; }
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1;
        if (d < R) { const f = (R - d) / R * (down ? 7 : 4); p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy;
      }
      ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y, dot, dot);
    }
  }
  img.onload = build; img.src = "assets/logo.png";
  new ResizeObserver(build).observe(frame);
  if (calm) return;

  const point = (e) => { const r = frame.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  const away = () => { mx = my = -999; down = false; };
  frame.addEventListener("pointermove", point);
  frame.addEventListener("pointerdown", (e) => { point(e); down = !e.target.closest("a"); });
  frame.addEventListener("pointerup", (e) => { down = false; if (e.pointerType !== "mouse") away(); });
  frame.addEventListener("pointercancel", away);
  frame.addEventListener("pointerleave", away);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(frame);

  let started = 0;
  (function loop(t = 0) {
    requestAnimationFrame(loop);
    if (!visible) return;
    started = started || t;
    const age = t - started - introDelay;
    paint(age > 300);
    if (age < 400) return;
    const f0 = frame.getBoundingClientRect();
    const rects = letters.map((l) => l.el.getBoundingClientRect()); // read all first, then write
    letters.forEach((l, i) => {
      const b = rects[i], dx = b.left + b.width / 2 - f0.left - mx, dy = b.top + b.height / 2 - f0.top - my, d = Math.hypot(dx, dy) || 1;
      if (d < 100) { const f = (100 - d) / 100 * 6; l.vx += dx / d * f; l.vy += dy / d * f; l.r += f * Math.sign(dx || 1); }
      l.vx = (l.vx - l.x * .02) * .86; l.vy = (l.vy - l.y * .02) * .86;
      l.x += l.vx; l.y += l.vy; l.r *= .93;
      if (Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.r) + Math.abs(l.vx) + Math.abs(l.vy) < .3) l.x = l.y = l.r = l.vx = l.vy = 0;
      place(l);
    });
  })();
})();

// ---- Words light up as you scroll; project cards shrink as the next one stacks on top
const words = [...document.querySelectorAll(".word")];
const projects = [...document.querySelectorAll(".proj")];
const rowList = document.querySelector(".rows"), rows = [...rowList.children];
const noHover = matchMedia("(hover: none)");
const steps = [...document.querySelectorAll(".steps li")], screens = [...document.querySelectorAll("a.browser")];
function spotlight() {
  const line = innerHeight * .55;
  // process cards: the one at the middle line; if several sit side by side, scrolling walks through them
  const row = steps.filter((li) => { const r = li.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
  let step = null;
  if (row.length) { const r = row[0].getBoundingClientRect(); step = row[Math.floor((line - r.top) / r.height * row.length)] || row[row.length - 1]; }
  steps.forEach((li) => li.classList.toggle("on", noHover.matches && li === step));
  // project previews: tilt while near the middle of the screen and not covered by the next card
  screens.forEach((el) => {
    const r = el.getBoundingClientRect(), mid = r.top + r.height / 2, next = el.closest(".proj").nextElementSibling;
    const open = !next || next.getBoundingClientRect().top > mid;
    el.classList.toggle("on", noHover.matches && open && mid > innerHeight * .25 && mid < innerHeight * .8);
  });
}
function onMove() {
  spotlight();
  // on touch screens, highlight whichever service is crossing the middle of the screen
  const active = noHover.matches && rows.find((li) => { const r = li.getBoundingClientRect(); return r.top <= innerHeight * .55 && r.bottom > innerHeight * .55; });
  rows.forEach((li) => li.classList.toggle("on", li === active));
  rowList.classList.toggle("live", !!active);
  words.forEach((w) => w.classList.toggle("lit", w.getBoundingClientRect().top < innerHeight * .72));
  projects.forEach((card, i) => {
    const next = projects[i + 1];
    let covered = 0;
    if (next && getComputedStyle(card).position === "sticky") {
      const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
      covered = Math.min(1, Math.max(0, 1 - gap / card.offsetHeight));
    }
    card.style.transform = calm || !covered ? "" : `scale(${1 - covered * .06})`;
    card.style.filter = covered ? `brightness(${1 - covered * .25})` : "";
  });
}
onMove(); addEventListener("scroll", onMove, { passive: true }); addEventListener("resize", onMove);

// ---- Scroll reveal (never used on the hero, so it reads immediately)
const rvTargets = document.querySelectorAll(".sec-head,.rows,.steps li,.about>*,.stage,.contact-grid>*");
rvTargets.forEach((el) => el.classList.add("rv"));
const rvo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rvo.unobserve(e.target); } }), { threshold: .1 });
rvTargets.forEach((el) => rvo.observe(el));

// ---- Live site previews: scale 1280px-wide iframes to fit their frame
function fitViews() {
  document.querySelectorAll(".view").forEach((v) => {
    v.querySelector("iframe").style.transform = `scale(${v.clientWidth / 1280})`;
  });
}
fitViews(); addEventListener("resize", fitViews);

// ---- Before / after demo
(function () {
  const items = [
    ["Missed WhatsApp enquiry", "Auto-replied in seconds", "#eefcb8"],
    ["Invoices typed into Excel", "Invoices send themselves", "#e2dbff"],
    ["Follow up with that lead?", "Follow-ups scheduled", "#ffdcd2"],
    ["Website looks outdated", "Fast, modern website", "#cdeefc"],
    ["Same reply, 40th time", "AI assistant answers", "#eefcb8"],
    ["Double-booked again", "Calendar stays in sync", "#e2dbff"],
    ["Copy-pasting data", "Sheets update themselves", "#ffdcd2"],
    ["Where's that file?", "Everything in one dashboard", "#cdeefc"],
  ];
  // hand-placed scatter (fractions of free space) + tilt
  const chaos = [[.02,.1,-6],[.3,.55,4],[.55,.05,-3],[.78,.5,7],[.12,.62,5],[.42,.2,-8],[.68,.78,3],[.88,.12,-5]];

  const board = document.getElementById("board");
  const tc = document.getElementById("t-chaos"), to = document.getElementById("t-order");
  const hint = document.getElementById("hint"), knob = document.querySelector(".knob");
  const GAP = 12, H = 76;
  const chips = items.map(([a, b, c], i) => {
    const el = document.createElement("div");
    el.className = "chip";
    el.style.setProperty("--c", c);
    el.style.setProperty("--d", (i * 0.045).toFixed(2) + "s");
    el.innerHTML = `<span class="t"><span class="a">${a}</span><span class="b">${b}</span></span><span class="ok">✓</span>`;
    board.appendChild(el);
    return el;
  });

  let isOrder = false, timer, auto = true;
  function layout() {
    const W = board.clientWidth, cols = W > 760 ? 4 : 2, rows = Math.ceil(items.length / cols);
    const w = (W - (cols - 1) * GAP) / cols;
    const bh = rows * (H + GAP) - GAP + (W > 760 ? 70 : 40);
    board.style.height = bh + "px";
    chips.forEach((el, i) => {
      el.style.width = w + "px"; el.style.height = H + "px";
      const [fx, fy, r] = chaos[i];
      el.style.setProperty("--cx", (fx * (W - w)) + "px");
      el.style.setProperty("--cy", (fy * (bh - H)) + "px");
      el.style.setProperty("--cr", r + "deg");
      el.style.setProperty("--ox", ((i % cols) * (w + GAP)) + "px");
      el.style.setProperty("--oy", (Math.floor(i / cols) * (H + GAP)) + "px");
    });
    apply();
  }
  function apply() {
    chips.forEach((el) => {
      el.style.setProperty("--x", el.style.getPropertyValue(isOrder ? "--ox" : "--cx"));
      el.style.setProperty("--y", el.style.getPropertyValue(isOrder ? "--oy" : "--cy"));
      el.style.setProperty("--r", isOrder ? "0deg" : el.style.getPropertyValue("--cr"));
    });
    board.classList.toggle("order", isOrder);
    tc.classList.toggle("on", !isOrder); to.classList.toggle("on", isOrder);
    tc.setAttribute("aria-selected", !isOrder); to.setAttribute("aria-selected", isOrder);
    knob.style.setProperty("--kw", (isOrder ? to : tc).offsetWidth + "px");
    knob.style.transform = `translateX(${isOrder ? tc.offsetWidth : 0}px)`;
    hint.textContent = isOrder ? "same business, tidied up" : "your business today";
  }
  function set(v) { isOrder = v; apply(); }
  function loop() { clearInterval(timer); if (auto) timer = setInterval(() => set(!isOrder), 3800); }

  tc.onclick = () => { auto = false; clearInterval(timer); set(false); };
  to.onclick = () => { auto = false; clearInterval(timer); set(true); };
  addEventListener("resize", layout);
  document.fonts && document.fonts.ready.then(layout);
  layout();

  if (calm) { auto = false; set(true); return; }
  // start only when the board is on screen, so visitors see the "before" first
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => { if (auto) { set(true); loop(); } }, 1200);
  }, { threshold: .6 });
  io.observe(board);
})();
