const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const body = document.body;
// Keep the visitor's explicit, site-only preference across releases and reloads.
// Without a choice, respect the accessibility preference of the device.
const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
const lightweight = navigator.connection?.saveData || navigator.deviceMemory <= 2 ||
  navigator.hardwareConcurrency <= 2;
body.classList.toggle("lightweight", Boolean(lightweight));
const motionKey = "siteon-portfolio-motion-v1";
const motionURL = new URL(location.href);
let motionPreference = "system";
try {
  const saved = localStorage.getItem(motionKey);
  if (saved === "on" || saved === "off") motionPreference = saved;
} catch {}
const requestedMotion = motionURL.searchParams.get("motion");
if (["on", "off", "system"].includes(requestedMotion)) {
  motionPreference = requestedMotion;
  try {
    if (motionPreference === "system") localStorage.removeItem(motionKey);
    else localStorage.setItem(motionKey, motionPreference);
  } catch {}
  // The query is an intentional choice, not a permanent cache-busting URL.
  motionURL.searchParams.delete("motion");
  try { history.replaceState(null, "", motionURL); } catch {}
}
const reducedMotion = () =>
  motionPreference === "off" ||
  (motionPreference === "system" && prefersStill.matches);
const paused = () => body.classList.contains("still");
let motionNotice, motionSettings;
function motionLink(mode, label) {
  const link = document.createElement("a");
  const url = new URL(location.href);
  url.searchParams.set("motion", mode);
  if (mode === "on") url.hash = "";
  link.href = url.href;
  link.textContent = label;
  return link;
}
function updateMotionControls(stop) {
  const notice = document.createElement("span");
  notice.textContent = motionPreference === "off"
    ? "Animações reduzidas neste site."
    : "Seu dispositivo está configurado para reduzir movimento.";
  motionNotice.hidden = !stop;
  motionNotice.replaceChildren(notice, motionLink("on", "Ativar animações"));
  const status = document.createElement("span");
  status.textContent = "Animações: " + (stop ? "reduzidas" : "ativas");
  motionSettings.replaceChildren(status,
    motionLink(stop ? "on" : "off", stop ? "Ativar" : "Reduzir movimento"));
  if (motionPreference !== "system") {
    motionSettings.append(motionLink("system", "Usar padrão do dispositivo"));
  }
}
motionNotice = document.createElement("aside");
motionNotice.className = "motion-notice";
motionNotice.setAttribute("aria-label", "Preferência de movimento");
$(".copy .buttons").after(motionNotice);
motionSettings = document.createElement("div");
motionSettings.className = "motion-settings";
motionSettings.setAttribute("aria-label", "Preferência de movimento");
$("footer .wrap").append(motionSettings);
function setMotion(stop) {
  document.documentElement.dataset.motion = stop ? "reduce" : "full";
  body.classList.toggle("still", stop);
  body.classList.toggle("moving", !stop);
  if (stop) document.getAnimations().forEach((a) => a.cancel());
  updateMotionControls(stop);
  document.dispatchEvent(new Event("motionchange"));
}
setMotion(reducedMotion());
prefersStill.addEventListener("change", () => setMotion(reducedMotion()));
function tween(el, frames, duration = 550, delay = 0) {
  if (!paused() && el.animate)
    el.animate(frames, {
      duration,
      easing: "cubic-bezier(.2,.78,.22,1)",
      delay,
      fill: "backwards",
    });
}
const menu = $("#menu");
function toggleMenu(open) {
  body.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleMenu(!body.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && body.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
$("#year").textContent = new Date().getFullYear();

// Metadata, filters and preview URLs all come from the static gallery.
const cards = all(".project-card");
const titleOf = (card) => $("h3", card).textContent.trim();
const imageOf = (card, width = 1360) => {
  const src = $("img", card).src;
  return width === 1360
    ? src
    : src
        .replace("/live/", "/devices/")
        .replace(".webp", "-" + width + ".webp");
};
const normalize = (value) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const keywords = cards.map((card) => normalize(card.textContent));
const categories = [...new Set(cards.map((card) => card.dataset.category))];
const filters = $(".filters"),
  search = $("#search"),
  reset = $("#reset"),
  more = $("#more");
let category = "Todos",
  matches = cards,
  expanded = false;
function filter(animate = true) {
  const positions = new Map();
  if (animate && !paused()) {
    for (const card of cards) {
      if (!card.hidden) positions.set(card, card.getBoundingClientRect());
    }
  }
  const terms = normalize(search.value.trim()).split(/\s+/);
  matches = cards.filter(
    (card, i) =>
      (category === "Todos" || card.dataset.category === category) &&
      terms.every((word) => keywords[i].includes(word)),
  );
  const filtered = category !== "Todos" || search.value.trim() !== "";
  cards.forEach((card) => {
    const index = matches.indexOf(card);
    card.hidden = index < 0 || (!filtered && !expanded && index >= 6);
  });
  if (positions.size) {
    for (const card of matches) {
      if (card.hidden) continue;
      const before = positions.get(card);
      const after = card.getBoundingClientRect();
      if (after.top > innerHeight || after.bottom < 0) continue;
      const dx = before ? before.left - after.left : 0;
      const dy = before ? before.top - after.top : 14;
      if (dx || dy) tween(card, [
        { translate: Math.max(-48, Math.min(48, dx)) + "px " +
            Math.max(-32, Math.min(32, dy)) + "px", opacity: before ? .8 : .35 },
        { translate: "0", opacity: 1 },
      ], 310);
    }
  }
  $("#count").textContent = matches.length
    ? matches.length + (matches.length === 1 ? " projeto" : " projetos")
    : "Nenhum resultado. Tente outro termo.";
  reset.hidden = !filtered;
  $("#reels").hidden = filtered || expanded;
  more.hidden = filtered || expanded || matches.length <= 6;
  more.textContent = "Ver todos os " + cards.length + " projetos";
  $("#immersive").disabled = !matches.length;
  for (const button of filters.children)
    button.setAttribute(
      "aria-pressed",
      String(button.textContent === category),
    );
}
for (const name of ["Todos", ...categories]) {
  const button = document.createElement("button");
  button.className = "filter-button";
  button.textContent = name;
  button.onclick = () => {
    category = name;
    filter();
  };
  filters.append(button);
}
search.oninput = () => filter();
more.onclick = () => {
  expanded = true;
  filter();
  $(".shot", cards[6]).focus();
};
reset.onclick = () => {
  category = "Todos";
  search.value = "";
  filter();
  search.focus();
};
filter(false);

// The same navigation supports mouse, touch and keyboard in both galleries.
function navigate(root, move) {
  $(".back", root).onclick = () => move(-1);
  $(".next", root).onclick = () => move(1);
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let start;
  root.addEventListener("pointerdown", (e) => {
    if (e.isPrimary) start = [e.clientX, e.clientY];
  });
  root.addEventListener("pointercancel", () => {
    start = null;
  });
  root.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      move(dx < 0 ? 1 : -1);
      const block = (event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      root.addEventListener("click", block, { once: true, capture: true });
      setTimeout(() => root.removeEventListener("click", block, true), 300);
    }
  });
}
const highlights = cards.slice(0, 4);
const stories = [
  "Treino presencial ou consultoria online? Conheça as duas modalidades e escolha como começar.",
  "Combine sabores, ajuste quantidades e monte um pedido de doces para enviar pelo WhatsApp.",
  "Acompanhe o caminho do grão até a xícara, da escolha da origem ao ponto da torra.",
  "Explore cores e acabamentos, encontre uma inspiração e solicite um horário para cuidar das unhas.",
];
const stage = $("#stage"),
  demo = $("#demo"),
  tabs = $("#tabs");
let current = 0,
  transition;
// Reuse gallery images, preparing transitions only near the stage.
const covers = highlights.map((card) => $("img", card));
function prepareTransition() {
  if (lightweight || paused() || location.protocol === "file:" || document.hidden) return;
  for (const img of covers) img.loading = "eager";
  transition ??= liquidTransition($("canvas", demo)) || false;
}
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  if (window.requestIdleCallback) window.requestIdleCallback(prepareTransition);
  else setTimeout(prepareTransition, 0);
}).observe(stage);
highlights.forEach((card, i) => {
  const button = document.createElement("button");
  const n = document.createElement("small");
  n.textContent = "0" + (i + 1);
  button.append(n, titleOf(card));
  button.onclick = () => feature(i);
  tabs.append(button);
});
function feature(index, automatic = false) {
  const last = current;
  current = (index + highlights.length) % highlights.length;
  if (last !== current && !paused() && transition) {
    transition(covers[last], covers[current]);
  }
  const card = highlights[current];
  $(".feature").setAttribute("aria-live", automatic ? "off" : "polite");
  stage.dataset.slide = current;
  $("#number").textContent = "0" + (current + 1);
  $("#name").textContent = titleOf(card);
  $("#kind").textContent =
    card.dataset.category + " / " + $(".meta span", card).textContent;
  $("#story").textContent = stories[current];
  $("#visit").href = $(".actions a", card).href;
  $(".large", demo).src = imageOf(card);
  $(".large", demo).alt = titleOf(card);
  $(".phone", demo).src = imageOf(card, 390);
  all("button", tabs).forEach((btn, i) =>
    btn.setAttribute("aria-pressed", String(i === current)),
  );
  stage.dispatchEvent(new Event("slidechange"));
  const scene = $("#scene");
  scene.replaceChildren();
  for (let i = 0; i < 12; i++) {
    const item = document.createElement("i");
    item.style.cssText =
      "--x:" +
      (38 + ((i * 37) % 62)) +
      "%;--y:" +
      (((i * 43) % 104) - 5) +
      "%;--r:" +
      i * 48 +
      "deg;--speed:" +
      (2 + (i % 5)) +
      "s;--delay:-" +
      i +
      "s";
    scene.append(item);
  }
  tween($(".feature"), [
    { opacity: 0, translate: "-20px 0" },
    { opacity: 1, translate: "0" },
  ]);
  const entrances = [
    "translateX(20%) skew(-10deg)",
    "translateY(20%) rotate(8deg) scale(.82)",
    "scale(1.1)",
    "translateY(7%)",
  ];
  tween(
    demo,
    [{ opacity: 0, transform: entrances[current] }, { opacity: 1 }],
    current === 2 ? 1100 : 660,
  );
  tween(stage, [
    { clipPath: "inset(0 0 0 11% round 22px)" },
    { clipPath: "inset(0 0 0 0 round 22px)" },
  ]);
}
feature(0);
navigate($("#projetos"), (step) => feature(current + step));

const viewer = $("#viewer"),
  screenImage = $(".screen img"),
  budget = $("#budget"),
  form = $("form", budget);
let deck = [],
  selected = 0,
  width = 1360;
function renderPreview() {
  const card = deck[selected];
  $("h2", viewer).textContent = titleOf(card);
  $("a", viewer).href = $(".actions a", card).href;
  screenImage.dataset.width = width;
  screenImage.src = imageOf(card, width);
  screenImage.alt = titleOf(card) + " em " + width + " px";
  all(".devices button").forEach((btn) =>
    btn.setAttribute(
      "aria-pressed",
      String(Number(btn.dataset.width) === width),
    ),
  );
  $(".controls", viewer).hidden = deck.length < 2;
  tween(
    screenImage,
    [
      { opacity: 0.1, scale: ".93" },
      { opacity: 1, scale: "1" },
    ],
    380,
  );
}
function preview(card, list = cards) {
  deck = list;
  selected = deck.indexOf(card);
  width = innerWidth < 650 ? 390 : 1360;
  viewer.showModal();
  renderPreview();
}
all(".devices button").forEach(
  (btn) =>
    (btn.onclick = () => {
      width = Number(btn.dataset.width);
      renderPreview();
    }),
);
navigate(viewer, (step) => {
  selected = (selected + step + deck.length) % deck.length;
  renderPreview();
});
$("#immersive").onclick = () => preview(matches[0], matches);
demo.onclick = () => preview(highlights[current], highlights);
all("dialog").forEach((dialog) => {
  $(".close", dialog).onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  });
});
all(".example").forEach(
  (btn) =>
    (btn.onclick = () =>
      preview(cards.find((card) => titleOf(card) === btn.dataset.example))),
);

// The brief stays in this tab until the visitor chooses to open WhatsApp.
const fields = form.elements;
categories.forEach((name) => $("#segments").append(new Option(name, name)));
function recommend() {
  const query = normalize(fields.ramo.value.trim());
  const terms = [...form.querySelectorAll(":checked")].map((el) =>
    normalize(el.value),
  );
  const goal = ["empresa", "pedido", "agendamento", "cotação"][
    fields.objetivo.selectedIndex
  ];
  const tokens = query.split(/\s+/).filter((t) => t.length > 2);
  const styles = ["clinica", "salao", "donuts", "fitness", "agencias"];
  const points = (text) =>
    tokens.filter((t) => text.includes(t)).length * 8 +
    terms.filter((t) => text.includes(t)).length * 2 +
    Number(text.includes(goal)) * 2 +
    Number(text.includes(styles[fields.estilo.selectedIndex]));
  const ordered = cards
    .map((card, i) => ({ name: titleOf(card), score: points(keywords[i]) }))
    .sort((a, b) => b.score - a.score);
  const old = fields.referencia.value;
  fields.referencia.length = 1;
  ordered.forEach(({ name, score }, i) =>
    fields.referencia.add(
      new Option((score > 0 && i < 3 ? "Sugestão · " : "") + name, name),
    ),
  );
  fields.referencia.value = old;
}
function brief(card) {
  if (viewer.open) viewer.close();
  if (card) fields.ramo.value = card.dataset.category;
  recommend();
  fields.referencia.value = card ? titleOf(card) : "";
  budget.showModal();
}
cards.forEach((card) => {
  $(".shot", card).onclick = () => preview(card, matches);
  $(".similar", card).onclick = () => brief(card);
});
$(".similar", viewer).onclick = () => brief(deck[selected]);
all(".brief").forEach((btn) => (btn.onclick = () => brief()));
form.oninput = (e) => {
  if (["ramo", "objetivo", "recurso", "estilo"].includes(e.target.name))
    recommend();
  fields.ramo.setCustomValidity("");
};
form.onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(form);
  if (!data.get("ramo").trim()) {
    fields.ramo.setCustomValidity("Informe seu ramo de atuação.");
    fields.ramo.reportValidity();
    return;
  }
  const lines = [
    "Olá, Gustavo! Quero um orçamento para meu site.",
    "Negócio: " + data.get("ramo").trim(),
    "Objetivo: " + data.get("objetivo"),
    "Estilo: " + data.get("estilo"),
  ];
  if (data.get("cores")) lines.push("Cores: " + data.get("cores"));
  if (data.has("recurso"))
    lines.push("Recursos: " + data.getAll("recurso").join(", "));
  if (data.get("referencia"))
    lines.push("Referência: " + data.get("referencia"));
  window.open(
    "https://wa.me/5551995118200?text=" + encodeURIComponent(lines.join("\n")),
    "_blank",
    "noopener",
  );
};

const opening = $(".hero");
const steps = $("ol"),
  portrait = $("#sobre img"),
  progress = $("#progress");
const navLinks = all("#nav a");
function onScroll() {
  const height = document.documentElement.scrollHeight - innerHeight;
  const top = opening.getBoundingClientRect();
  if (top.bottom >= -innerHeight || paused()) {
    const amount = paused() || lightweight ? 0 : Math.min(1, scrollY / top.height);
    opening.style.setProperty("--exit", amount);
  }
  progress.style.scale = (height > 0 ? scrollY / height : 0) + " 1";
  const bounds = steps.getBoundingClientRect();
  const fraction = Math.min(
    1,
    Math.max(0, (innerHeight * 0.62 - bounds.top) / bounds.height),
  );
  steps.style.setProperty("--pct", fraction * 100 + "%");
  const offset =
    portrait.parentElement.getBoundingClientRect().top / innerHeight;
  portrait.style.translate = paused() || lightweight
    ? "0"
    : "0 " + Math.max(-4, Math.min(4, (offset - 0.3) * 8)) + "%";
  const active =
    $("#duvidas").getBoundingClientRect().top < innerHeight * 0.4
      ? null
      : navLinks
          .filter(
            (link) =>
              $(link.hash).getBoundingClientRect().top < innerHeight * 0.4,
          )
          .pop();
  navLinks.forEach((a) => a.classList.toggle("active", a === active));
}
let scrollFrame;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = null;
    onScroll();
  });
}, { passive: true });
window.addEventListener("resize", onScroll);
new ResizeObserver(onScroll).observe(body);
document.addEventListener("motionchange", onScroll);
onScroll();
const reveal = new IntersectionObserver((entries) => {
  let order = 0;
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    if (paused() || target.matches(":focus-within")) continue;
    const heading = target.matches("h2");
    const card = target.matches(".project-card");
    const delay = card ? Math.min(order++, 4) * 55 : target.matches("footer .buttons") ? 110 : 0;
    const start = { opacity: .25, translate: "0 18px" };
    if (!lightweight && (heading || card)) {
      start.clipPath = heading ? "inset(0 0 90%)" : "inset(5% 3% 0 round 14px)";
    }
    tween(target, [start, { opacity: 1, translate: "0", clipPath: "inset(-20px)" }],
      lightweight ? 240 : heading ? 550 : 420, delay);
  }
});
all(".block h2,.project-card,li,details,#sobre p,footer h2,footer .buttons,footer .wordmark")
  .forEach((el) => reveal.observe(el));

const pointer = matchMedia("(hover:hover) and (pointer:fine)");
for (const item of all(".shot,.primary")) {
  item.onpointermove = (e) => {
    if (!pointer.matches || paused()) return;
    const rect = item.getBoundingClientRect();
    item.style.setProperty("--x", e.clientX - rect.left + "px");
    item.style.setProperty("--y", e.clientY - rect.top + "px");
  };
  item.onpointerleave = () => {
    item.style.removeProperty("--x");
    item.style.removeProperty("--y");
  };
}
