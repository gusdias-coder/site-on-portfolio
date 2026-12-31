const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const body = document.body;
const reduced = window.siteonMotion || matchMedia("(prefers-reduced-motion: reduce)");
function tween(el, frames, duration = 550, delay = 0) {
  if (el?.animate && !reduced.matches)
    el.animate(frames, {
      duration,
      easing: "cubic-bezier(.2,.78,.22,1)",
      delay,
      fill: "backwards",
    });
}
const menu = $("#menu");
function toggleMenu(open) {
  if (open === body.classList.contains("open")) return;
  body.classList.toggle("open", open);
  for (const el of all("main,footer,header .bar > :not(#nav):not(#menu),.motion-notice")) el.inert = open;
  if (open) {
    navLinks[0].focus({preventScroll:true});
    navLinks.forEach((link,i) => tween(link,[{opacity:.4,translate:"0 -6px"},{opacity:1,translate:"0"}],190,i*26));
  }
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
menu.onclick = () => toggleMenu(!body.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Tab" && body.classList.contains("open")) {
    const cycle = [menu, ...navLinks];
    const index = cycle.indexOf(document.activeElement);
    e.preventDefault();
    cycle[(index + (e.shiftKey ? -1 : 1) + cycle.length) % cycle.length].focus();
  }
  if (e.key === "Escape" && body.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
$("#year").textContent = new Date().getFullYear();

// Metadata, filters and preview URLs all come from the static gallery.
const cards = all(".project-card", $("#project-data")?.content || document);
const titleOf = (card) => $("h3", card).textContent.trim();
const imageOf = (card, width = 1360) => {
  const src = new URL($("img", card).getAttribute("src"), document.baseURI).href;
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
  more = $("#more"), goal = $("#goal");
let category = "Todos",
  matches = cards,
  expanded = false;
function filter() {
  const previous = new Map(cards.filter(c=>!c.hidden).map(c=>[c,c.getBoundingClientRect()]));
  const terms = normalize(search.value.trim()).split(/\s+/);
  matches = cards.filter(
    (card, i) =>
      (!goal?.value || card.dataset.goal === goal.value) &&
      (category === "Todos" || card.dataset.category === category) &&
      terms.every((word) => keywords[i].includes(word)),
  );
  const filtered = Boolean(goal?.value || category !== "Todos" || search.value.trim());
  cards.forEach((card) => {
    const index = matches.indexOf(card);
    card.hidden = index < 0 || (!filtered && !expanded && index >= 6);
  });
  for (const card of matches) {
    if (card.hidden || reduced.matches) continue;
    const old = previous.get(card), rect = card.getBoundingClientRect();
    const start = old ? {translate:(old.left-rect.left)+"px "+(old.top-rect.top)+"px"} : {opacity:.4};
    tween(card,[start,{translate:"0",opacity:1}],260);
  }
  $("#count").textContent = matches.length
    ? matches.length + (matches.length === 1 ? " projeto" : " projetos")
    : "Não encontramos esse projeto. Experimente outro nome, segmento ou recurso.";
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
if (filters) {
for (const name of ["Todos", ...categories]) {
  const button = document.createElement("button");
  button.className = "filter-button";
  button.textContent = name;
  button.onclick = () => {
    category = name;
    filter();
    matches.slice(0, 6).forEach((card, i) =>
      tween(
        card,
        [
          { translate: "0 16px", opacity: 0.2 },
          { translate: "0", opacity: 1 },
        ],
        330,
        i * 35,
      ),
    );
  };
  filters.append(button);
}
search.oninput = filter;
if (goal) goal.onchange = filter;
more.onclick = () => {
  expanded = true;
  filter();
  $(".shot", cards[6]).focus();
};
reset.onclick = () => {
  category = "Todos";
  if (goal) goal.value = "";
  search.value = "";
  filter();
  search.focus();
};
filter();
}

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
  "Uma página que explica as modalidades de treino e facilita a escolha do acompanhamento ideal.",
  "Um cardápio que facilita a escolha de sabores e organiza pedidos pelo WhatsApp.",
  "Uma experiência que valoriza a história da marca, da origem do grão à xícara.",
  "Uma vitrine de inspirações que aproxima a visitante da solicitação de horário.",
];
const stage = $("#stage"),
  demo = $("#demo"),
  tabs = $("#tabs");
let current = 0,
  transition;
const covers = (stage ? highlights : []).map((card) => {
  const img = new Image();
  img.src = imageOf(card);
  return img;
});
if (stage) highlights.forEach((card, i) => {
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
  if (last !== current && !reduced.matches && location.protocol !== "file:") {
    transition ??= liquidTransition($("canvas", demo));
    transition?.(covers[last], covers[current]);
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
if (stage) { feature(0); navigate($("#projetos"), (step) => feature(current + step)); }

const viewer = $("#viewer"),
  screenImage = $(".screen img", viewer),
  previewLoading = $(".preview-loading", viewer),
  previewError = $(".preview-error", viewer),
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
  previewError.hidden = true;
  screenImage.src = imageOf(card, width);
  screenImage.alt = titleOf(card) + " em " + width + " px";
  previewLoading.hidden = screenImage.complete;
  screenImage.hidden = !screenImage.complete || !screenImage.naturalWidth;
  previewError.hidden =
    !screenImage.complete || Boolean(screenImage.naturalWidth);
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
screenImage.addEventListener("load", () => {
  previewLoading.hidden = true;
  previewError.hidden = true;
  screenImage.hidden = false;
});
screenImage.addEventListener("error", () => {
  previewLoading.hidden = true;
  screenImage.hidden = true;
  previewError.hidden = false;
});
function preview(card, list = cards) {
  if (!card) return;
  deck = list;
  selected = deck.indexOf(card);
  width = innerWidth < 650 ? 390 : 1360;
  renderPreview();
  if (!viewer.open) viewer.showModal();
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
if ($("#immersive")) $("#immersive").onclick = () => preview(matches[0], matches);
if (demo) demo.onclick = () => preview(highlights[current], highlights);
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
all("[data-example]").forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    const card = cards.find(
      (item) => titleOf(item) === trigger.dataset.example,
    );
    if (!card || typeof viewer.showModal !== "function") return;
    trigger.focus({ preventScroll: true });
    preview(card);
    event.preventDefault();
  });
});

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
function brief(card, fast = false) {
  if (viewer.open) viewer.close();
  if (card) fields.ramo.value = card.dataset.category;
  recommend();
  fields.referencia.value = card ? titleOf(card) : "";
  mode(fast);
  budget.showModal();
  budget.scrollTop = 0;
}
cards.forEach((card) => {
  $(".shot", card).onclick = () => preview(card, matches);
  const similar = $(".similar", card); if (similar) similar.onclick = () => brief(card);
});
$(".similar", viewer).onclick = () => brief(deck[selected]);
all(".brief").forEach(
  (btn) =>
    (btn.onclick = () => {
      if (btn.dataset.plan) fields.plano.value = btn.dataset.plan;
      brief(null, !btn.dataset.plan);
    }),
);
form.oninput = (e) => {
  if (["ramo", "objetivo", "recurso", "estilo"].includes(e.target.name))
    recommend();
  fields.ramo.setCustomValidity("");
  updateMessage();
};
let quickMode = false;
function mode(fast) {
  quickMode = fast;
  $("#quick").setAttribute("aria-pressed", fast);
  $("#full").setAttribute("aria-pressed", !fast);
  $("#custom").hidden = fast;
  fields.nome.required = fields.empresa.required = !fast;
  fields.tipo.required = fast;
  updateMessage();
}
$("#quick").onclick = () => mode(true);
$("#full").onclick = () => mode(false);
function message() {
  const data = new FormData(form);
  const base = ["Olá, Gustavo! Gostaria de solicitar um orçamento."];
  if (fields.tipo.value) base.push("Formato: " + fields.tipo.value);
  if (fields.ramo.value.trim())
    base.push("Segmento: " + fields.ramo.value.trim());
  if (quickMode) return base;
  const lines = [
    ...base,
    "Nome: " + data.get("nome").trim(),
    "Empresa: " + data.get("empresa").trim(),
    "Plano: " + data.get("plano"),

    "Objetivo: " + data.get("objetivo"),
    "Estilo: " + data.get("estilo"),
  ];
  if (data.get("site")) lines.push("Instagram ou site: " + data.get("site"));
  if (data.get("obs")) lines.push("Informações adicionais: " + data.get("obs"));
  if (data.get("cores")) lines.push("Cores: " + data.get("cores"));
  if (data.has("recurso"))
    lines.push("Recursos: " + data.getAll("recurso").join(", "));
  if (data.get("referencia"))
    lines.push("Referência: " + data.get("referencia"));
  return lines.filter((line) => !line.endsWith(": "));
}
function updateMessage() {
  const box = $("#message"),
    old = Array.from(box.children, (n) => n.textContent);
  box.replaceChildren(
    ...message().map((line) => {
      const row = document.createElement("div");
      row.textContent = line;
      if (!old.includes(line))
        tween(
          row,
          [
            { opacity: 0.5, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          160,
        );
      return row;
    }),
  );
}
form.onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(form);
  if (!data.get("ramo").trim()) {
    fields.ramo.setCustomValidity("Informe seu ramo de atuação.");
    fields.ramo.reportValidity();
    return;
  }
  const lines = message();
  window.open(
    "https://wa.me/5551995118200?text=" + encodeURIComponent(lines.join("\n")),
    "_blank",
    "noopener",
  );
};

const steps = $("#como-funciona ol"),
  portrait = $("#sobre img"),
  progress = $("#progress");
const navLinks = all("#nav a");
const mobilePortrait = matchMedia("(max-width: 740px)");
function onScroll() {
  document.querySelector("header").classList.toggle("compact",scrollY > 48);
  const height = document.documentElement.scrollHeight - innerHeight;
  progress.style.scale = (height > 0 ? scrollY / height : 0) + " 1";
  if (steps) {
    const bounds = steps.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (innerHeight * .62 - bounds.top) / bounds.height));
    steps.style.setProperty("--pct", fraction * 100 + "%");
  }
  if (portrait && !reduced.matches) {
    const offset = portrait.parentElement.getBoundingClientRect().top / innerHeight;
    portrait.style.translate = mobilePortrait.matches ? "" : "0 " + Math.max(-4, Math.min(4, (offset - .3) * 8)) + "%";
  }

}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
new ResizeObserver(onScroll).observe(body);
onScroll();
const reveal = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }, index) => {
    if (!isIntersecting) return;
    reveal.unobserve(target);
    tween(
      target,
      [
        { opacity: 0, translate: "0 24px" },
        { opacity: 1, translate: "0" },
      ],
      440, Math.min(index, 3) * 55,
    );
  }),
);
all(".page-intro h1,.block h2,.context-cta,.formats-list article,.project-card,.spotlight,.page-tiles a,.offers article,li,details,footer .wordmark").forEach((el) =>
  reveal.observe(el),
);

const pointer = matchMedia("(hover:hover) and (pointer:fine)");
for (const item of all(".shot,.primary")) {
  item.onpointermove = (e) => {
    if (!pointer.matches || reduced.matches) return;
    const rect = item.getBoundingClientRect();
    item.style.setProperty("--x", e.clientX - rect.left + "px");
    item.style.setProperty("--y", e.clientY - rect.top + "px");
  };
  item.onpointerleave = () => {
    item.style.removeProperty("--x");
    item.style.removeProperty("--y");
  };
}

const desktop = matchMedia("(min-width:1121px)");
const activePage = navLinks.find(a => a.pathname.split("/").pop() === (location.pathname.split("/").pop() || "index.html"));
const rail = $("#nav");
function highlight(link = activePage) {
  if (!desktop.matches || !link) return;
  rail.style.setProperty("--left", link.offsetLeft + "px");
  rail.style.setProperty("--length", link.offsetWidth + "px");
}
for (const link of navLinks) {
  link.toggleAttribute("data-current",link === activePage);
  if (link === activePage) link.setAttribute("aria-current","page");
  else link.removeAttribute("aria-current");
  link.onpointerenter = link.onfocus = () => highlight(link);
}
rail.onpointerleave = rail.onfocusout = () => highlight();
desktop.onchange = () => toggleMenu(false);
new ResizeObserver(() => highlight()).observe(rail);
document.fonts.ready.then(() => highlight());

for (const card of all(".spotlight,.offers article,.project-card")) {
  card.addEventListener("pointermove", event => {
    if (!pointer.matches || reduced.matches || event.pointerType !== "mouse") return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX-box.left)/box.width;
    const y = (event.clientY-box.top)/box.height;
    card.style.setProperty("--light", x*100+"% "+y*100+"%");
    card.style.rotate = (0.5-y)+" "+(x-0.5)+" 0 "+Math.min(2,4*Math.hypot(x-.5,y-.5))+"deg";
  });
  card.onpointerleave = () => card.style.rotate = "";
}
const strip = $(".spotlight-grid");
strip?.addEventListener("wheel", event => {
  if (!pointer.matches || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const old = strip.scrollLeft;
  strip.scrollLeft += event.deltaY * (event.deltaMode ? 30 : 1);
  if (old !== strip.scrollLeft) event.preventDefault();
}, {passive:false});
const ambient = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle("sleeping", !entry.isIntersecting);
});
all(".hero,.latest,.page-tiles,.context-cta").forEach(el=>ambient.observe(el));
document.addEventListener("visibilitychange",()=>body.classList.toggle("sleeping",document.hidden));
