// The page around the demo: tour steps, notes card, language switch, reset, the "Tour" panel on phones.
// <body data-state-key="a,b"> names the sessionStorage keys the app keeps its demo state in.
// A tour step posts { demo: "tour", step } to the app; src/demo/tour.ts opens the screen and points at it.
(() => {
  const frame = document.querySelector("#app");
  const { stateKey, langKey } = document.body.dataset;
  const panel = document.querySelector(".panel");
  const aboutButtons = document.querySelectorAll(".about");
  const steps = document.querySelectorAll("[data-step]");
  const store = {
    get: (key) => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set: (key, value) => {
      try {
        localStorage.setItem(key, value);
      } catch {}
    },
  };
  let lang = store.get(langKey) === "zh" ? "zh" : "en";

  const markStep = (active) => {
    for (const step of steps) {
      if (step === active) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    }
  };
  const setPanel = (open) => {
    panel.classList.toggle("open", open);
    for (const button of aboutButtons) button.textContent = open ? button.dataset.close : button.dataset.open;
  };
  const show = () => {
    markStep(null);
    frame.src = `app.html?lang=${lang}`;
    for (const button of document.querySelectorAll(".lang button")) button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  };

  for (const button of document.querySelectorAll(".lang button")) {
    button.addEventListener("click", () => {
      if (button.dataset.lang === lang) return;
      lang = button.dataset.lang;
      show();
    });
  }
  for (const button of document.querySelectorAll(".reset")) {
    button.addEventListener("click", () => {
      try {
        for (const key of stateKey.split(",")) sessionStorage.removeItem(key);
      } catch {}
      markStep(null);
      frame.contentWindow?.location.reload();
    });
  }
  for (const step of steps) {
    step.addEventListener("click", () => {
      markStep(step);
      setPanel(false);
      const tag = `${[...steps].indexOf(step) + 1} / ${steps.length}`;
      frame.contentWindow?.postMessage({ demo: "tour", step: step.dataset.step, tag }, "*");
      frame.focus();
    });
  }
  for (const button of aboutButtons) button.addEventListener("click", () => setPanel(!panel.classList.contains("open")));

  const setCard = (hidden) => {
    document.body.classList.toggle("card-hidden", hidden);
    store.set("demo-card-hidden", hidden ? "1" : "0");
  };
  setCard(store.get("demo-card-hidden") === "1");
  document.querySelector(".close")?.addEventListener("click", () => setCard(true));
  document.querySelector(".reopen")?.addEventListener("click", () => setCard(false));

  show();
})();
