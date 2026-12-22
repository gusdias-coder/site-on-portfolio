(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "siteon-theme";
  let choice, button;
  try {
    choice = localStorage.getItem(key);
  } catch {}
  function apply() {
    const dark = choice ? choice === "dark" : system.matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#08090d" : "#f7f9ff");
    if (button) {
      button.setAttribute(
        "aria-label",
        dark ? "Usar tema claro" : "Usar tema escuro",
      );
      button.title = button.getAttribute("aria-label");
    }
  }
  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    button = document.createElement("button");
    button.className = "circle theme";
    button.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>';
    button.onclick = () => {
      choice =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, choice);
      } catch {}
      apply();
    };
    document.querySelector(".bar .contact").after(button);
    apply();
  });
})();
