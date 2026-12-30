(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const languages = $(".languages");

  document.addEventListener("click", (event) => {
    if (!languages.contains(event.target)) languages.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && languages.open) {
      languages.open = false;
      languages.querySelector("summary").focus();
    }
  });

  // Keep the visitor at the same section when switching languages.
  const anchors = new Set(["#play", "#heroes", "#journey", "#support", "#privacy"]);
  function linkLanguages() {
    const hash = anchors.has(location.hash) ? location.hash : "";
    for (const link of document.querySelectorAll(".languages [data-language]")) link.hash = hash;
  }
  linkLanguages();
  window.addEventListener("hashchange", linkLanguages);

  const display = $("#game-screen");
  const thumbnail = display.querySelector("img");
  const zoom = $("#zoom");
  const full = zoom.querySelector("img");
  document.querySelectorAll("[data-device]").forEach((choice) => {
    choice.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector("[data-device][aria-current]").removeAttribute("aria-current");
      choice.setAttribute("aria-current", "true");
      thumbnail.alt = choice.dataset.description;
      thumbnail.width = Number(choice.dataset.width);
      thumbnail.height = Number(choice.dataset.height);
      thumbnail.src = choice.href;
      display.href = choice.href;
    });
  });
  display.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !zoom.showModal) return;
    event.preventDefault();
    full.src = thumbnail.src;
    full.alt = thumbnail.alt;
    zoom.showModal();
  });
  zoom.addEventListener("click", (event) => {
    if (event.target === zoom) zoom.close();
  });

  const notice = $("#outfit");
  for (const button of document.querySelectorAll("[data-look]")) {
    button.disabled = false;
    button.addEventListener("click", () => {
      const look = (Number(button.dataset.look) + 1) % 6;
      button.dataset.look = String(look);
      notice.textContent = button.querySelector("b").textContent +
        " · " + notice.dataset.label + " " + (look + 1) + " / 6";
    });
  }
  $("#style-hint").hidden = false;
})();
