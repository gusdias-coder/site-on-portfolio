const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const body = document.body;
function tween(el, frames, duration = 550, delay = 0) {
  if (el.animate && !reduced.matches)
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
  menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  if (open)
    navLinks.forEach((link, i) =>
      tween(
        link,
        [
          { opacity: 0, transform: "translateY(-7px)" },
          { opacity: 1, transform: "none" },
        ],
        210,
        25 * i,
      ),
    );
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
const goal = $("#goal");
goal.onchange = () => filter();
function filter() {
  const before = new Map(
    cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]),
  );
  const terms = normalize(search.value.trim()).split(/\s+/);
  matches = cards.filter(
    (card, i) =>
      (!goal.value || card.dataset.goal === goal.value) &&
      (category === "Todos" || card.dataset.category === category) &&
      terms.every((word) => keywords[i].includes(word)),
  );
  const filtered =
    goal.value || category !== "Todos" || search.value.trim() !== "";
  cards.forEach((card) => {
    const index = matches.indexOf(card);
    card.hidden = index < 0 || (!filtered && !expanded && index >= 6);
  });
  $("#count").textContent = matches.length
    ? matches.length + (matches.length === 1 ? " projeto" : " projetos")
    : "Não encontramos esse projeto. Experimente outro nome, segmento ou recurso.";
  reset.hidden = !filtered;
  $(".results").hidden = !filtered;
  more.hidden = filtered || expanded || matches.length <= 6;
  more.textContent = "Ver todos os " + cards.length + " projetos";
  $("#immersive").disabled = !matches.length;
  filters.value = category;
  if (!reduced.matches)
    for (const card of matches.filter((c) => !c.hidden)) {
      const prev = before.get(card),
        next = card.getBoundingClientRect();
      tween(
        card,
        [
          prev
            ? {
                transform:
                  "translate(" +
                  (prev.left - next.left) +
                  "px," +
                  (prev.top - next.top) +
                  "px)",
              }
            : { opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        240,
      );
    }
}
for (const name of categories) filters.add(new Option(name, name));
filters.onchange = () => {
  category = filters.value;
  filter();
};
search.oninput = filter;
more.onclick = () => {
  expanded = true;
  filter();
  $(".shot", cards[6]).focus();
};
reset.onclick = () => {
  goal.value = "";
  category = "Todos";
  search.value = "";
  filter();
  search.focus();
};
filter();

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
const featuredCards = [cards[4], cards[1], cards[0], cards[2], cards[3]];
const showroom = $(".showroom");
let featured = 0;
navigate(showroom, (step) => {
  featured = (featured + step + 5) % 5;
  const card = featuredCards[featured];
  const title = titleOf(card);
  const label = $(".switcher a");
  const previewLink = $(".devices-link");
  label.href = previewLink.href = $("h3 a", card).href;
  const segment = document.createElement("span");
  segment.textContent = " / " + card.dataset.category;
  label.replaceChildren(title, segment);
  tween(label, [{ opacity: 0.3 }, { opacity: 1 }], 200);
  const img = $(".laptop img", showroom);
  img.src = imageOf(card);
  img.alt = "Site de " + title;
  tween(img, [{ opacity: 0.55 }, { opacity: 1 }], 300);
});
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
  screenImage.alt =
    titleOf(card) +
    " — " +
    $('.devices [data-width="' + width + '"]').textContent;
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
    240,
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
$("#immersive").onclick = () => preview(matches[0], matches);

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

const navLinks = all("#nav a");
const header = $(".site-header");
const nav = $("#nav");
const tracker = $(".tracker", nav);
const compact = matchMedia("(max-width: 1079px)");
let currentLink;
function indicate(link) {
  if (compact.matches || !link) return;
  tracker.style.width = link.offsetWidth + "px";
  tracker.style.transform = "translateX(" + link.offsetLeft + "px)";
}
function layoutNavigation() {
  toggleMenu(false);
  // Keep keyboard order consistent with the visible controls.
  if (compact.matches) menu.after(nav);
  else $(".contact", header).before(nav);
  indicate(currentLink);
}
compact.addEventListener("change", layoutNavigation);
layoutNavigation();
navLinks.forEach((link) => {
  link.addEventListener("pointerenter", () => indicate(link));
  link.addEventListener("focus", () => indicate(link));
  link.addEventListener("click", () => {
    if (!compact.matches) return;
    toggleMenu(false);
    const target = $(link.hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
});
nav.addEventListener("pointerleave", () => indicate(currentLink));
document.addEventListener("focusin", (event) => {
  if (!nav.contains(event.target)) {
    indicate(currentLink);
    if (event.target !== menu && body.classList.contains("open"))
      toggleMenu(false);
  }
});
function onScroll() {
  header.classList.toggle("lifted", scrollY > 28);
  const threshold = Math.max(96, Math.min(innerHeight * 0.32, 260));
  const active =
    navLinks.findLast(
      (link) => $(link.hash).getBoundingClientRect().top <= threshold,
    ) || navLinks[0];
  if (active === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  currentLink = active;
  active.setAttribute("aria-current", "location");
  indicate(active);
}
window.addEventListener("scroll", onScroll, { passive: true });
new ResizeObserver(() => {
  onScroll();
  indicate(currentLink);
}).observe(body);
new ResizeObserver(() => indicate(currentLink)).observe(nav);
onScroll();

for (const img of all(".shot img,.phone-tour img,.laptop img")) {
  function fallback() {
    if (img.dataset.retry === img.src) {
      img.style.visibility = "hidden";
      img.parentElement.dataset.placeholder = img.alt;
      return;
    }
    img.src = img.src
      .replace("/live/", "/devices/")
      .replace("/tours/", "/devices/")
      .replace(/(-mobile)?\.webp$/, "-768.webp");
    img.dataset.retry = img.src;
  }
  img.addEventListener("error", fallback);
  img.addEventListener("load", () => {
    img.style.visibility = "";
    delete img.parentElement.dataset.placeholder;
  });
  if (img.complete && !img.naturalWidth) fallback();
}
const stages = all("#como-funciona li");
function progress() {
  for (const step of stages) {
    const rect = step.getBoundingClientRect(),
      pct = (innerHeight * 0.6 - rect.top) / rect.height;
    step.style.setProperty("--fill", Math.min(1, Math.max(0, pct)));
    step.classList.toggle("current", pct >= 0 && pct < 1);
  }
}
window.addEventListener("scroll", progress, { passive: true });
progress();
