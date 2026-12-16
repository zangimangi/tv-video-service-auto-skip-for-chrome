(() => {
  "use strict";

  const api = window.TVVideoAutoSkip;
  const clicked = new WeakSet();
  let skipIntroEnabled = false;
  let nextEpisodeEnabled = false;
  let queued = false;

  function scan(root = document) {
    if (skipIntroEnabled) api.findIntroButtons(root).forEach(clickOnce);
    if (nextEpisodeEnabled) api.findNextButtons(root).forEach(clickOnce);
  }

  function clickOnce(button) {
    if (clicked.has(button)) return;
    clicked.add(button);
    button.click();
  }

  function queueScan() {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; scan(); });
  }

  function applySettings(settings) {
    skipIntroEnabled = settings.skipIntroEnabled !== false;
    nextEpisodeEnabled = settings.nextEpisodeEnabled !== false;
    queueScan();
  }

  chrome.storage.sync.get({ skipIntroEnabled: true, nextEpisodeEnabled: true }, applySettings);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    const settings = {};
    if (changes.skipIntroEnabled) settings.skipIntroEnabled = changes.skipIntroEnabled.newValue;
    if (changes.nextEpisodeEnabled) settings.nextEpisodeEnabled = changes.nextEpisodeEnabled.newValue;
    if (Object.keys(settings).length) chrome.storage.sync.get({ skipIntroEnabled, nextEpisodeEnabled }, (stored) => applySettings({ ...stored, ...settings }));
  });

  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes" && record.target instanceof HTMLElement) {
        if (skipIntroEnabled && api.isSkipButton(record.target)) scan(record.target);
        if (nextEpisodeEnabled && api.isNextButton(record.target)) scan(record.target);
      }
      for (const node of record.addedNodes) {
        if (node instanceof Element) scan(node);
      }
    }
    queueScan();
  }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ["class", "style", "hidden", "disabled", "aria-disabled", "aria-label", "title"]
  });

  // Streaming services can show their next-episode prompt before playback
  // ends. Only allow the click after the media element reports `ended`.
  document.addEventListener("ended", () => {
    if (nextEpisodeEnabled && api.hasEndedVideo()) scan();
  }, true);

  window.setInterval(queueScan, 500);
})();
