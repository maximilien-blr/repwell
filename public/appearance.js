// Blocking head script: resolve the canvas before React or its styles load.
(() => {
  const key = "repwell.appearance";
  const media = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  function read() {
    try {
      const value = localStorage.getItem(key);
      if (value === "dark" || value === "light") return value;
    } catch {
      /* Storage is optional for system appearance. */
    }
    return "system";
  }
  let preference = read();
  function apply() {
    const dark =
      preference === "system" ? media.matches : preference === "dark";
    const canvas = dark ? "#08090B" : "#f4f6fb";
    root.dataset.theme = root.style.colorScheme = dark ? "dark" : "light";
    root.style.setProperty("--canvas", canvas);
    root.style.backgroundColor = "var(--canvas)";
    meta.content = canvas;
  }
  apply();
  media.addEventListener("change", apply);
  window.addEventListener("pageshow", apply);
  window.repwellAppearance = {
    get: () => preference,
    set(value) {
      preference = value;
      apply();
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
  };
})();
