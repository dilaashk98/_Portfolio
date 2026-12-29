// Edit these values. Leave "" until you have the real detail.
const CONFIG = { email: "", phone: "", github: "", linkedin: "", cv: "" }; // cv: "assets/documents/cv.pdf"
// Edit each project. pdf: "assets/documents/project-1.pdf"; live: full https address
const PROJECTS = [1, 2, 3, 4].map(n => ({ title: n === 1 ? "Dreamwalk.lk" : `Project ${n}`, description: "[Short project description]", tech: ["[Technology 1]", "[Technology 2]"], images: n === 1 ? ["assets/images/projects/dreamwalk-1.png", "assets/images/projects/dreamwalk-2.png"] : [1, 2, 3].map(i => `assets/images/projects/project-${n}-${i}.svg`), pdf: "", live: "" }));

const $$ = s => document.querySelectorAll(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });
const note = document.getElementById("note");
let timer;
function link(a, url, label) {
  if (url) { a.href = url; if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } return; }
  a.href = "#"; a.addEventListener("click", e => { e.preventDefault(); note.textContent = `${label} will be added soon.`; note.hidden = false; clearTimeout(timer); timer = setTimeout(() => note.hidden = true, 2500); });
}
$$("[data-link]").forEach(a => {
  const k = a.dataset.link, v = CONFIG[k];
  link(a, v && (k === "email" ? `mailto:${v}` : k === "phone" ? `tel:${v.replace(/\s/g, "")}` : v), { email: "Email", phone: "Phone", github: "GitHub", linkedin: "LinkedIn", cv: "CV" }[k]);
  if (k === "cv" && v) a.download = "";
});
$$("[data-text]").forEach(n => { const v = CONFIG[n.dataset.text]; if (v) n.textContent = v; });

const box = document.getElementById("lightbox"), big = box.querySelector("img");
let shots = [], at = 0, title = "";
function show(i) { at = (i + shots.length) % shots.length; big.src = shots[at]; big.alt = `${title}, image ${at + 1} of ${shots.length}`; }
function openImage(p, i) { shots = p.images; title = p.title; show(i); box.showModal(); }
box.addEventListener("click", e => { if (e.target === box || e.target.matches("[data-close]")) box.close(); else if (e.target.dataset.step) show(at + Number(e.target.dataset.step)); });
box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });

function shot(p, i, cls) {
  const b = el("button", cls), img = el("img");
  b.type = "button"; b.setAttribute("aria-label", `Enlarge ${p.title} image ${i + 1}`);
  img.src = p.images[i]; img.alt = ""; img.loading = "lazy";
  b.append(img); b.addEventListener("click", () => openImage(p, i));
  return b;
}
document.getElementById("projects").append(...PROJECTS.map(p => {
  const c = el("article", "card"), body = el("div", "p-4"), thumbs = el("div", "thumbs"), tags = el("ul", "tags"), row = el("div", "mt-4 flex flex-wrap gap-2");
  thumbs.append(...p.images.slice(1).map((_, i) => shot(p, i + 1, "thumb")));
  tags.append(...p.tech.map(t => el("li", "", t)));
  for (const [t, u, what] of [["Read PDF", p.pdf, "PDF"], ["Live website", p.live, "Live website"]]) { const a = el("a", "btn-dark", t); link(a, u, what); if (u) { a.target = "_blank"; a.rel = "noopener"; } row.append(a); }
  body.append(thumbs, el("h3", "text-lg", p.title), el("p", "text-sm", p.description), el("p", "tech-label", "Technologies I used"), tags, row);
  c.append(shot(p, 0, "cover"), body);
  return c;
}));

$$("[data-reveal]").forEach(a => a.addEventListener("click", () => {
  const out = document.getElementById("reveal"), link = el("a", "link", a.dataset.reveal);
  link.href = a.href; out.replaceChildren(link);
}));

const form = document.getElementById("contact-form"), status = document.getElementById("form-status");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const send = form.querySelector("button");
  send.disabled = true; status.textContent = "Sending...";
  try {
    const res = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    const data = await res.json();
    if (!res.ok || String(data.success) !== "true") throw new Error();
    form.reset(); status.textContent = "Thank you. Your message was sent.";
  } catch { status.textContent = "The message could not be sent. Please email dkumarathunga98@gmail.com."; }
  send.disabled = false;
});

// Typewriter
const titles = ["Web Designer", "Web Developer", "Front End Developer"];
const out = document.getElementById("type");
if (reduced) out.textContent = titles.join(", ");
else {
  let t = 0, i = 0, del = false;
  (function tick() {
    const w = titles[t]; i += del ? -1 : 1; out.textContent = w.slice(0, i);
    let wait = del ? 45 : 90;
    if (!del && i === w.length) { del = true; wait = 1600; }
    else if (del && i === 0) { del = false; t = (t + 1) % titles.length; wait = 350; }
    setTimeout(tick, wait);
  })();
}

// Skill bars and counters, once each
if (!reduced && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const v = +e.target.dataset.v, pct = e.target.querySelector(".pct"), start = performance.now();
    e.target.querySelector(".fill").style.width = v + "%";
    (function count(now) { const p = Math.min(Math.max((now - start) / 1400, 0), 1); pct.textContent = Math.round(v * p) + "%"; if (p < 1) requestAnimationFrame(count); })(start);
  }), { threshold: 0.6 });
  $$(".skill").forEach(s => { s.querySelector(".fill").style.width = "0%"; s.querySelector(".pct").textContent = "0%"; io.observe(s); });
  const fade = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("wait"); fade.unobserve(e.target); } }));
  $$(".reveal").forEach(s => { s.classList.add("wait"); fade.observe(s); });
}

// Active navigation
const sectionNav = document.querySelector(".section-nav");
const menuToggle = document.querySelector(".menu-toggle");
const links = [...$$(".nav-links a")];
function closeMenu() {
  sectionNav.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open section menu");
}
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  sectionNav.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close section menu" : "Open section menu");
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
let picked = "", restY = null, rest; // keep the clicked item until the page moves away from where it landed
const settle = () => { clearTimeout(rest); rest = setTimeout(() => restY = scrollY, 200); };
function spy() {
  let id = "about";
  $$("main section").forEach(s => { if (s.getBoundingClientRect().top < 120) id = s.id; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = "contact";
  if (id === "info") id = "about";
  links.forEach(a => a.toggleAttribute("aria-current", a.hash === (picked || "#" + id)));
}
links.forEach(a => a.addEventListener("click", () => { picked = a.hash; restY = null; settle(); spy(); closeMenu(); }));
addEventListener("scroll", () => {
  if (restY === null) settle();
  else if (Math.abs(scrollY - restY) > 60) picked = "";
  spy();
}, { passive: true });
spy();

const backToTop = document.getElementById("back-to-top");
addEventListener("scroll", () => { backToTop.hidden = scrollY < 300; }, { passive: true });
backToTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

// Page background: VANTA.NET, with the CSS gradient on #hero-bg as the static fallback
addEventListener("load", () => {
  const hero = document.getElementById("hero-bg");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const weak = navigator.connection?.saveData || navigator.deviceMemory <= 2;
  let effect = null, visible = true;
  function hasWebGL() {
    const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  }
  if (weak || !window.VANTA?.NET || !window.THREE || !hasWebGL()) return;
  function update() {
    const run = visible && !motion.matches && !document.hidden;
    if (run && !effect) {
      const small = innerWidth < 640;
      try {
        effect = VANTA.NET({ el: hero, THREE: window.THREE, color: 0x1f3a68, backgroundColor: 0xf2f2f2,
          points: small ? 6 : 8, maxDistance: small ? 18 : 20, spacing: small ? 20 : 18,
          mouseControls: true, touchControls: false, gyroControls: false, showDots: true });
      } catch { effect = null; }
    } else if (!run && effect) {
      effect.destroy();
      effect = null;
    }
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(hero);
  motion.addEventListener?.("change", update);
  document.addEventListener("visibilitychange", update);
  addEventListener("pagehide", () => { effect?.destroy(); effect = null; });
  addEventListener("pageshow", update);
  update();
});
