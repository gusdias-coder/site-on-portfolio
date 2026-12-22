document.querySelector("#year").textContent = new Date().getFullYear();
const cards = [...document.querySelectorAll(".project-card")];
const search = document.querySelector("#search");
const filters = document.querySelector(".filters");
const count = document.querySelector("#count");
const reset = document.querySelector("#reset");
const normalize = (value) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const keywords = cards.map((card) => normalize(card.textContent));
let category = "Todos";

function filter() {
  const terms = normalize(search.value.trim()).split(/\s+/);
  let total = 0;
  cards.forEach((card, i) => {
    card.hidden =
      (category !== "Todos" && card.dataset.category !== category) ||
      !terms.every((term) => keywords[i].includes(term));
    if (!card.hidden) total++;
  });
  count.textContent = total
    ? total + (total === 1 ? " projeto" : " projetos")
    : "Nenhum projeto encontrado. Tente outro termo.";
  reset.hidden = category === "Todos" && !search.value;
  for (const button of filters.children)
    button.setAttribute(
      "aria-pressed",
      String(button.textContent === category),
    );
}
for (const name of new Set([
  "Todos",
  ...cards.map((card) => card.dataset.category),
])) {
  const button = document.createElement("button");
  button.className = "filter-button";
  button.textContent = name;
  button.onclick = () => {
    category = name;
    filter();
  };
  filters.append(button);
}
search.oninput = filter;
reset.onclick = () => {
  search.value = "";
  category = "Todos";
  filter();
  search.focus();
};
filter();

const highlights = cards.slice(0, 4);
const preview = document.querySelector(".preview");
const caption = document.querySelector("#caption");
let current = 0;
function change(direction) {
  current = (current + direction + highlights.length) % highlights.length;
  const card = highlights[current];
  preview.href = card.querySelector("a").href;
  const image = card.querySelector("img").cloneNode();
  image.loading = "eager";
  preview.replaceChildren(image);
  caption.textContent =
    "0" + (current + 1) + " / 04　" + card.querySelector("h3").textContent;
}
document.querySelector("#prev").onclick = () => change(-1);
document.querySelector("#next").onclick = () => change(1);
