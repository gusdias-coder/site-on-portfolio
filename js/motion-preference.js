(() => {
  // Respect OS accessibility by default, but allow a deliberate site-only choice.
  const key = "siteon-portfolio-motion-v1";
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const callbacks = new Set();
  let preference = "system";
  try {
    const saved = localStorage.getItem(key);
    if (["on", "off"].includes(saved)) preference = saved;
  } catch {}
  const url = new URL(location.href);
  const requested = url.searchParams.get("motion");
  if (["on", "off", "system"].includes(requested)) {
    preference = requested;
    try {
      if (preference === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, preference);
    } catch {}
    // A preference link applies once; ordinary reloads use the stored choice.
    url.searchParams.delete("motion");
    try { history.replaceState(null, "", url); } catch {}
  }
  const isReduced = () => preference === "off" || (preference === "system" && media.matches);
  window.siteonMotion = {
    get matches() { return isReduced(); },
    addEventListener(type, callback) { if (type === "change") callbacks.add(callback); },
    removeEventListener(type, callback) { if (type === "change") callbacks.delete(callback); }
  };
  function apply() { root.dataset.motion = isReduced() ? "reduce" : "full"; }
  apply();
  function preferenceLink(mode, label, className = "") {
    const a = document.createElement("a");
    const link = new URL(location.href);
    link.searchParams.set("motion", mode);
    // Replay the entrance when explicitly turning the experience on.
    if (mode === "on" && (link.pathname.endsWith("/") || link.pathname.endsWith("/index.html"))) link.hash = "";
    a.href = link.href;
    a.textContent = label;
    a.className = className;
    return a;
  }
  let banner, control;
  function updateControls() {
    if (banner) {
      banner.hidden = !isReduced();
      banner.replaceChildren();
      const message = document.createElement("span");
      message.textContent = preference === "off"
        ? "Animações desativadas neste site."
        : "Seu dispositivo está configurado para reduzir movimento.";
      banner.append(message, preferenceLink("on", "Ativar animações", "motion-enable"));
    }
    if (control) {
      const label = document.createElement("span");
      label.textContent = "Animações: " + (isReduced() ? "reduzidas" : "ativas") +
        (preference === "system" ? " (sistema)" : " (preferência do site)");
      control.replaceChildren(label, preferenceLink(isReduced() ? "on" : "off", isReduced() ? "Ativar" : "Reduzir"));
      if (preference !== "system") control.append(preferenceLink("system", "Usar padrão do dispositivo"));
    }
  }
  media.addEventListener("change", () => {
    apply(); updateControls();
    for (const callback of callbacks) callback({ matches: isReduced() });
  });
  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector("header");
    if (header) {
      banner = document.createElement("aside");
      banner.className = "motion-notice";
      banner.setAttribute("aria-label", "Preferência de animações");
      header.after(banner);
    }
    const footer = document.querySelector("footer .wrap");
    if (footer) {
      control = document.createElement("div");
      control.className = "motion-settings";
      footer.append(control);
    }
    updateControls();
  });
})();
