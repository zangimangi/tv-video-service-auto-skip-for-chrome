(() => {
  "use strict";

  const INTRO_SELECTORS = [
    '[data-uia="player-skip-intro"]',
    '[data-uia="player-skip-recap"]',
    '[data-uia*="skip-credit" i]',
    '[data-testid*="skip-outro" i]',
    '[data-testid*="skip-credit" i]',
    ".atvwebplayersdk-skipelement-button",
    '[data-testid*="skip-intro" i]',
    '[data-testid*="skip-recap" i]'
  ];
  const NEXT_SELECTORS = [
    '[data-uia="next-episode-seamless-button"]',
    '[data-uia="next-episode-button"]',
    '[data-testid*="next-episode" i]',
    '[aria-label*="next episode" i]',
    '[aria-label*="次のエピソード"]'
  ];
  const INTRO_WORDS = /(?:skip\s*(?:the\s*)?(?:intro|recap|opening|outro|ending|end\s*credits|credits)|(?:イントロ|オープニング|アウトロ|エンディング|エンドロール|クレジット)(?:を)?スキップ|スキップ\s*(?:イントロ|オープニング|アウトロ|エンディング|エンドロール|クレジット)|あらすじを?スキップ|ダイジェストを?スキップ)/i;
  const NEXT_WORDS = /(?:play\s*next\s*episode|next\s*episode|次のエピソード(?:を再生|へ)?|次の話(?:を再生|へ)?)/i;
  const SKIP_HINT = /skip|intro|recap|opening|outro|ending|credits|スキップ|イントロ|オープニング|アウトロ|エンディング|エンドロール|クレジット|あらすじ|ダイジェスト/i;

  function visible(element) {
    if (!(element instanceof HTMLElement) || !element.isConnected) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      style.pointerEvents !== "none" && Number.parseFloat(style.opacity || "1") > 0 &&
      rect.width > 0 && rect.height > 0;
  }

  function label(element) {
    return [element.getAttribute("aria-label"), element.getAttribute("title"), element.innerText, element.textContent]
      .filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  function disabled(element) {
    return element.disabled || element.getAttribute("aria-disabled") === "true" || element.closest('[aria-disabled="true"]');
  }

  function selectorMatch(element, selectors) {
    return selectors.some((selector) => {
      try { return element.matches(selector); } catch { return false; }
    });
  }

  function isInPlayer(element) {
    return Boolean(element.closest('video, [class*="player" i], [id*="player" i], [data-uia*="player" i], [data-testid*="player" i], [class*="playback" i]'));
  }

  function isSkipButton(element) {
    if (!(element instanceof HTMLElement)) return false;
    const text = label(element);
    const known = selectorMatch(element, INTRO_SELECTORS);
    if (!known && !element.matches("button, [role='button'], [tabindex='0']")) return false;
    if (/(?:ad|advertisement|広告)/i.test(`${element.className} ${text}`) && !known) return false;
    return known || INTRO_WORDS.test(text) || (SKIP_HINT.test(`${element.className} ${element.getAttribute("data-testid") || ""}`) && INTRO_WORDS.test(text));
  }

  function isNextButton(element) {
    if (!(element instanceof HTMLElement)) return false;
    const text = label(element);
    const known = selectorMatch(element, NEXT_SELECTORS);
    if (!isInPlayer(element)) return false;
    if (!known && (!element.matches("button, [role='button'], [tabindex='0']") || !isInPlayer(element))) return false;
    if (/(?:cancel|キャンセル|中止)/i.test(`${element.className} ${text}`)) return false;
    return known || NEXT_WORDS.test(text);
  }

  function hasEndedVideo() {
    return [...document.querySelectorAll("video")].some((video) => video.ended && visible(video) && isInPlayer(video));
  }

  function collect(root, selectors, predicate) {
    if (!(root instanceof Document || root instanceof Element)) return [];
    const found = new Set();
    if (root instanceof Element && predicate(root)) found.add(root);
    for (const selector of selectors) {
      try { root.querySelectorAll(selector).forEach((element) => found.add(element)); } catch { /* Invalid site selector: ignore it. */ }
    }
    root.querySelectorAll("button, [role='button'], [tabindex='0']").forEach((element) => {
      if (predicate(element)) found.add(element);
    });
    return [...found].filter((element) => visible(element) && !disabled(element));
  }

  window.TVVideoAutoSkip = {
    introSelectors: INTRO_SELECTORS,
    nextSelectors: NEXT_SELECTORS,
    findIntroButtons: (root = document) => collect(root, INTRO_SELECTORS, isSkipButton),
    findNextButtons: (root = document) => hasEndedVideo() ? collect(root, NEXT_SELECTORS, isNextButton) : [],
    hasEndedVideo,
    isSkipButton,
    isNextButton
  };
})();
