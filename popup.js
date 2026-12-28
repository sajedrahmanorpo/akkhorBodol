(function () {
  "use strict";

  const DEFAULTS = { enabled: true, danda: false, banglaDigits: false };
  const els = {
    enabled: document.getElementById("enabled"),
    toggleState: document.getElementById("toggle-state"),
    danda: document.getElementById("danda"),
    banglaDigits: document.getElementById("banglaDigits"),
    input: document.getElementById("input"),
    output: document.getElementById("output"),
    clear: document.getElementById("clear"),
    wordCount: document.getElementById("word-count"),
    copy: document.getElementById("copy"),
    copyLabel: document.getElementById("copy-label"),
    status: document.getElementById("status"),
    demoFrom: document.getElementById("demo-from"),
    demoTo: document.getElementById("demo-to"),
    demoCaption: document.getElementById("demo-caption"),
    demoDots: document.getElementById("demo-dots")
  };

  let settings = { ...DEFAULTS };

  const BANGLA_NUMBERS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  function toBanglaNumber(n) {
    return String(n).replace(/[0-9]/g, (d) => BANGLA_NUMBERS[Number(d)]);
  }

  function render() {
    els.enabled.checked = settings.enabled;
    els.danda.checked = settings.danda;
    els.banglaDigits.checked = settings.banglaDigits;
    document.body.classList.toggle("off", !settings.enabled);
    els.toggleState.textContent = settings.enabled ? "চালু আছে" : "বন্ধ আছে";
    els.demoCaption.textContent = settings.enabled
      ? "লিখুন, স্পেস দিন, বাংলা হয়ে যাবে"
      : "বন্ধ আছে। উপরের সুইচটা চালু করুন";
    convert();
  }

  function convert() {
    els.output.value = window.AkhorBodol.convert(els.input.value, settings);
    const words = els.input.value.trim()
      ? els.input.value.trim().split(/\s+/).length
      : 0;
    els.wordCount.textContent = words
      ? toBanglaNumber(words) + "টি শব্দ"
      : "";
  }

  function save(patch) {
    settings = { ...settings, ...patch };
    if (window.chrome && chrome.storage) {
      chrome.storage.local.set(patch);
    }
    render();
  }

  if (window.chrome && chrome.storage) {
    chrome.storage.local.get(DEFAULTS, (stored) => {
      settings = { ...DEFAULTS, ...stored };
      render();
    });
  } else {
    render();
  }

  /* Animated example: one word at a time, Banglish on the left,
     Bangla on the right. Pauses while the user is typing. */
  const DEMO_WORDS = [
    ["ami", "আমি"],
    ["banglay", "বাংলায়"],
    ["kotha", "কথা"],
    ["boli", "বলি"],
    ["dhonnobad", "ধন্যবাদ"]
  ];
  let demoIndex = 0;
  const demoBox = els.demoFrom.closest(".demo-words");
  DEMO_WORDS.forEach(() => {
    const dot = document.createElement("span");
    els.demoDots.appendChild(dot);
  });
  const dots = Array.from(els.demoDots.children);

  function paintDemo() {
    const [from, to] = DEMO_WORDS[demoIndex];
    els.demoFrom.textContent = from;
    els.demoTo.textContent = to;
    dots.forEach((dot, i) => dot.classList.toggle("active", i === demoIndex));
  }
  paintDemo();

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (!reduceMotion) {
    setInterval(() => {
      if (document.activeElement === els.input && els.input.value) return;
      demoBox.classList.add("changing");
      setTimeout(() => {
        demoIndex = (demoIndex + 1) % DEMO_WORDS.length;
        paintDemo();
        demoBox.classList.remove("changing");
      }, 230);
    }, 1700);
  }

  els.enabled.addEventListener("change", () =>
    save({ enabled: els.enabled.checked })
  );
  els.danda.addEventListener("change", () =>
    save({ danda: els.danda.checked })
  );
  els.banglaDigits.addEventListener("change", () =>
    save({ banglaDigits: els.banglaDigits.checked })
  );
  els.input.addEventListener("input", convert);

  els.clear.addEventListener("click", () => {
    els.input.value = "";
    els.status.textContent = "";
    convert();
    els.input.focus();
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      els.input.value = chip.dataset.example;
      els.status.textContent = "";
      convert();
      els.input.focus();
    });
  });

  els.copy.addEventListener("click", async () => {
    if (!els.output.value) {
      els.status.textContent = "আগে কিছু লিখুন";
      els.input.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(els.output.value);
    } catch (error) {
      els.output.select();
      document.execCommand("copy");
    }
    els.copyLabel.textContent = "কপি হয়েছে";
    els.status.textContent = "";
    setTimeout(() => (els.copyLabel.textContent = "কপি করুন"), 1600);
  });

  document
    .getElementById("convert-selection")
    .addEventListener("click", async () => {
      if (!window.chrome || !chrome.tabs) {
        els.status.textContent = "এই বোতামটা Chrome-এ ইনস্টল করার পর কাজ করবে";
        return;
      }
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      });
      if (!tab || !tab.id) return;
      try {
        const reply = await chrome.tabs.sendMessage(tab.id, {
          type: "AKHOR_BODOL_CONVERT_SELECTION"
        });
        els.status.textContent =
          reply && reply.ok
            ? reply.copied
              ? "বাংলা লেখাটা কপি করা হয়েছে"
              : "বাংলায় বদলে দেওয়া হয়েছে"
            : "আগে পেজে কিছু লেখা সিলেক্ট করুন";
      } catch (error) {
        els.status.textContent =
          "এই পেজে কাজ করবে না। সাধারণ কোনো ওয়েবসাইটে চেষ্টা করুন";
      }
    });

  document.getElementById("open-demo").addEventListener("click", () => {
    if (window.chrome && chrome.tabs && chrome.runtime) {
      chrome.tabs.create({ url: chrome.runtime.getURL("demo.html") });
    } else {
      window.open("demo.html", "_blank");
    }
  });
})();
