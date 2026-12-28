(function () {
  "use strict";

  const DEFAULTS = { enabled: true, danda: false, banglaDigits: false };
  let settings = { ...DEFAULTS };

  if (window.chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(DEFAULTS, (stored) => {
      settings = { ...DEFAULTS, ...stored };
      convertBulk();
    });
  }

  // The demo page lives inside the extension, where the content script
  // does not run, so it does the same space-to-convert trick itself.
  function convertWordBeforeCaret(el) {
    const caret = el.selectionStart;
    if (caret == null || caret !== el.selectionEnd) return;
    const before = el.value.slice(0, caret);
    const match = before.match(/([A-Za-z][A-Za-z']*)$/);
    if (!match) return;
    const word = match[1];
    const converted = window.AkhorBodol.convertTypedWord(word, settings);
    if (converted === word) return;
    const start = caret - word.length;
    el.value = el.value.slice(0, start) + converted + el.value.slice(caret);
    const newCaret = start + converted.length;
    el.setSelectionRange(newCaret, newCaret);
  }

  const TRIGGER_KEYS = new Set([" ", ",", ".", "?", "!", ";", ":", "Tab", "Enter"]);

  ["post", "comment"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (TRIGGER_KEYS.has(event.key)) convertWordBeforeCaret(el);
    });
  });

  const bulkInput = document.getElementById("bulk-input");
  const bulkOutput = document.getElementById("bulk-output");

  function convertBulk() {
    bulkOutput.value = window.AkhorBodol.convert(bulkInput.value, settings);
  }
  bulkInput.addEventListener("input", convertBulk);
  convertBulk();

  async function copyText(text, statusEl) {
    if (!text.trim()) {
      statusEl.textContent = "আগে কিছু লিখুন";
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      statusEl.textContent = "কপি হয়েছে";
    } catch (error) {
      statusEl.textContent = "কপি করা যায়নি, লেখাটা সিলেক্ট করে কপি করুন";
    }
    setTimeout(() => (statusEl.textContent = ""), 2000);
  }

  const post = document.getElementById("post");
  document.getElementById("copy-post").addEventListener("click", () =>
    copyText(
      window.AkhorBodol.convert(post.value, settings),
      document.getElementById("post-status")
    )
  );
  document.getElementById("clear-post").addEventListener("click", () => {
    post.value = "";
    post.focus();
  });
  document.getElementById("copy-bulk").addEventListener("click", () =>
    copyText(bulkOutput.value, document.getElementById("bulk-status"))
  );

  // Animated hero example, one word at a time.
  const HERO_WORDS = [
    ["ami", "আমি"],
    ["banglay", "বাংলায়"],
    ["kotha", "কথা"],
    ["boli", "বলি"],
    ["dhonnobad", "ধন্যবাদ"]
  ];
  const heroFrom = document.getElementById("hero-from");
  const heroTo = document.getElementById("hero-to");
  const heroBox = heroFrom.closest(".hero-words");
  let heroIndex = 0;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (!reduceMotion) {
    setInterval(() => {
      heroBox.classList.add("changing");
      setTimeout(() => {
        heroIndex = (heroIndex + 1) % HERO_WORDS.length;
        heroFrom.textContent = HERO_WORDS[heroIndex][0];
        heroTo.textContent = HERO_WORDS[heroIndex][1];
        heroBox.classList.remove("changing");
      }, 230);
    }, 1700);
  }
})();
