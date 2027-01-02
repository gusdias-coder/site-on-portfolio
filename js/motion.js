// Keep a single accessible phrase and leave the arrow SVG intact.
function composeHeadline() {
  if (paused() || lightweight) return;
  const title = $("#statement");
  title.setAttribute("aria-label", title.textContent.trim().replace(/\s+/g, " "));
  const lines = all(":scope > span", title);
  lines.forEach((line, row) => {
    let index = 0;
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    const runs = [];
    while (walker.nextNode()) {
      if (walker.currentNode.data.trim()) runs.push(walker.currentNode);
    }
    for (const run of runs) {
      const letters = document.createDocumentFragment();
      for (const char of run.data) {
        if (char === " ") {
          letters.append(" ");
          continue;
        }
        const glyph = document.createElement("i");
        glyph.textContent = char;
        glyph.style.setProperty("--cue", (row * 235 + index++ * 19) + "ms");
        if (char === ".") glyph.className = "stop";
        letters.append(glyph);
      }
      run.replaceWith(letters);
    }
    line.setAttribute("aria-hidden", "true");
  });
  title.classList.add("composed");
}
composeHeadline();

// The progress bar is the clock. Pausing CSS pauses the previews and the timer together.
const projects = $("#projetos");
const timeline = $("#timeline");
const formats = $(".formats");
const reels = $("#reels");
let inView = false;
let touching = false;
let hovering = false;
let focusHeld = false;
let loaded = false;

function poster(card, width) {
  const img = new Image();
  img.alt = "";
  img.decoding = "async";
  img.loading = "lazy";
  img.src = imageOf(card, width);
  return img;
}

function insertScrolls() {
  // The stills underneath stay available on slow connections or image errors.
  loaded = true;
  const card = highlights[current];
  for (const device of ["wide", "mobile"]) {
    const frame = document.createElement("span");
    frame.className = "scroll-frame " + device;
    const img = new Image();
    img.alt = "";
    img.onload = () => frame.classList.add("ready");
    img.src = imageOf(card)
      .replace("/live/", "/tours/")
      .replace(".webp", "-" + device + ".webp");
    frame.append(img);
    $("canvas", demo).before(frame);
  }
}

function syncPlayback() {
  const blocked =
    document.hidden ||
    viewer.open ||
    budget.open ||
    body.classList.contains("open");
  body.classList.toggle("suspended", blocked);
  const hold =
    blocked || paused() || !inView || touching || hovering || focusHeld;
  projects.classList.toggle("hold", hold);
  if (!lightweight && !hold && !loaded) insertScrolls();
}

function restartStory() {
  all(".scroll-frame", demo).forEach((frame) => frame.remove());
  loaded = false;
  timeline.replaceChildren();
  highlights.forEach((_, i) => {
    const segment = document.createElement("span");
    if (i < current) segment.className = "past";
    if (i === current) {
      const clock = document.createElement("i");
      clock.addEventListener("animationend", () => {
        if (clock.isConnected && !paused()) feature(current + 1, true);
      });
      segment.append(clock);
    }
    timeline.append(segment);
  });
  syncPlayback();
}
stage.addEventListener("slidechange", restartStory);
projects.addEventListener("pointerdown", () => {
  touching = true;
  syncPlayback();
});
function release() {
  if (!touching) return;
  touching = false;
  syncPlayback();
}
window.addEventListener("pointerup", release);
window.addEventListener("pointercancel", release);
stage.onpointerenter = (e) => {
  hovering = e.pointerType === "mouse";
  syncPlayback();
};
stage.onpointerleave = () => {
  hovering = false;
  syncPlayback();
};
projects.addEventListener("focusin", (e) => {
  focusHeld = e.target.matches(":focus-visible");
  syncPlayback();
});
projects.addEventListener("focusout", () => {
  focusHeld = false;
  syncPlayback();
});
document.addEventListener("visibilitychange", syncPlayback);
document.addEventListener("motionchange", syncPlayback);
const modalObserver = new MutationObserver(syncPlayback);
for (const dialog of [viewer, budget])
  modalObserver.observe(dialog, { attributeFilter: ["open"] });
new MutationObserver(syncPlayback).observe(body, {
  attributeFilter: ["class"],
});
new IntersectionObserver(
  ([entry]) => {
    // A tall mobile stage may never reach a fixed 42% visibility ratio.
    const available = entry.rootBounds?.height || innerHeight;
    inView = entry.isIntersecting && entry.intersectionRect.height >=
      Math.min(entry.boundingClientRect.height * 0.42, available * 0.35);
    syncPlayback();
  },
  { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.42], rootMargin: "-70px 0px 0px" },
).observe(stage);
restartStory();

// Present four actual responsive layouts in the services section.
for (const width of [1360, 1200, 768, 390]) {
  const img = poster(highlights[1], width);
  $(".frames").append(img);
}
formats.onclick = () => preview(highlights[1], highlights);

// Two interactive loops preview the projects beyond the first six.
for (const group of [cards.slice(6, 12), cards.slice(12)]) {
  const track = document.createElement("span");
  for (const card of [...group, ...group]) {
    const img = poster(card, 1360);
    img.dataset.index = cards.indexOf(card);
    track.append(img);
  }
  reels.append(track);
}
reels.onclick = (e) =>
  preview(cards[e.target.dataset.index] || cards[6], cards.slice(6));
const visibleEffects = new IntersectionObserver((entries) => {
  for (const entry of entries)
    entry.target.classList.toggle("on-screen", entry.isIntersecting);
});
for (const node of all(
  ".hero, .formats, #reels, #como-funciona, #sobre, footer, .tag, .project-card",
)) {
  visibleEffects.observe(node);
}

// Local feedback at the exact touch point, without taking over scrolling.
document.addEventListener("pointerdown", (e) => {
  const target = e.target.closest(
    ".pill,.circle,.shot,.filter-button,.formats",
  );
  if (!target || paused() || e.pointerType === "mouse") return;
  const rect = target.getBoundingClientRect();
  const ripple = document.createElement("i");
  ripple.className = "tap";
  ripple.style.left = e.clientX - rect.left + "px";
  ripple.style.top = e.clientY - rect.top + "px";
  target.append(ripple);
  setTimeout(() => ripple.remove(), 650);
});
all("li", steps).forEach((li, i) => li.style.setProperty("--index", i));

const header = $("header");
new IntersectionObserver(([entry]) => {
  header.classList.toggle("compact", !entry.isIntersecting);
}).observe($(".hero"));
