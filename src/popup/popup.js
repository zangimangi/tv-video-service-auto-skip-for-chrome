(() => {
  "use strict";
  const intro = document.querySelector("#skipIntroEnabled");
  const next = document.querySelector("#nextEpisodeEnabled");
  const status = document.querySelector("#status");

  function render(settings) {
    intro.checked = settings.skipIntroEnabled;
    next.checked = settings.nextEpisodeEnabled;
    status.textContent = `イントロ: ${intro.checked ? "ON" : "OFF"} / 次の話: ${next.checked ? "ON" : "OFF"}`;
  }

  chrome.storage.sync.get({ skipIntroEnabled: true, nextEpisodeEnabled: true }, render);
  intro.addEventListener("change", () => chrome.storage.sync.set({ skipIntroEnabled: intro.checked }, () => render({ skipIntroEnabled: intro.checked, nextEpisodeEnabled: next.checked })));
  next.addEventListener("change", () => chrome.storage.sync.set({ nextEpisodeEnabled: next.checked }, () => render({ skipIntroEnabled: intro.checked, nextEpisodeEnabled: next.checked })));
})();
