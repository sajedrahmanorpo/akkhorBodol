/*
 * AkhorBodol content script.
 *
 * While typing in a normal text field, pressing space (or , . ? ! ; : Tab)
 * converts the word just typed from Banglish to Bangla, in place.
 * Password, email, URL, phone and number fields are never touched,
 * and neither are code editors. Everything happens on this page only;
 * no text is sent anywhere.
 */
(function () {
  "use strict";
  if (window.__akhorBodolLoaded) return;
  window.__akhorBodolLoaded = true;

  const DEFAULTS = { enabled: true, danda: false, banglaDigits: false };
  let settings = { ...DEFAULTS };

  chrome.storage.local.get(DEFAULTS, (stored) => {
    settings = { ...DEFAULTS, ...stored };
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const key of Object.keys(DEFAULTS)) {
      if (changes[key]) settings[key] = changes[key].newValue;
    }
  });

  const SKIP_TYPES = new Set([
    "password", "email", "url", "tel", "number", "date", "time",
    "datetime-local", "month", "week", "hidden", "file", "color",
    "range", "checkbox", "radio", "submit", "button", "reset", "image"
  ]);

  function isCodeEditor(el) {
    return Boolean(
      el.closest &&
        el.closest(
          ".monaco-editor, .CodeMirror, .cm-editor, .ace_editor, [data-code-editor]"
        )
    );
  }

  function isEditableField(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (isCodeEditor(el)) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === "TEXTAREA") return true;
    if (tag === "INPUT") {
      const type = (el.getAttribute("type") || "text").toLowerCase();
      if (SKIP_TYPES.has(type)) return false;
      const inputMode = (el.getAttribute("inputmode") || "").toLowerCase();
      if (["numeric", "decimal", "tel", "email", "url"].includes(inputMode)) {
        return false;
      }
      const autocomplete = (el.getAttribute("autocomplete") || "").toLowerCase();
      if (/cc-|one-time-code|username|current-password|new-password/.test(autocomplete)) {
        return false;
      }
      return true;
    }
    return false;
  }

  function setNativeValue(el, value) {
    const proto =
      el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // Replace the Banglish word right before the caret in input/textarea.
  function convertWordBeforeCaret(el) {
    const caret = el.selectionStart;
    if (caret == null || caret !== el.selectionEnd) return false;
    const before = el.value.slice(0, caret);
    const match = before.match(/([A-Za-z][A-Za-z']*)$/);
    if (!match) return false;
    const word = match[1];
    const converted = window.AkhorBodol.convertTypedWord(word, settings);
    if (converted === word) return false;
    const start = caret - word.length;
    const next = el.value.slice(0, start) + converted + el.value.slice(caret);
    setNativeValue(el, next);
    const newCaret = start + converted.length;
    try {
      el.setSelectionRange(newCaret, newCaret);
    } catch (error) {
      /* some input types do not allow selection ranges */
    }
    return true;
  }

  // Same idea inside contentEditable (Facebook, Gmail, Docs-style editors).
  function convertWordInContentEditable() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !selection.isCollapsed) {
      return false;
    }
    const node = selection.anchorNode;
    if (!node || node.nodeType !== Node.TEXT_NODE) return false;
    const offset = selection.anchorOffset;
    const before = node.textContent.slice(0, offset);
    const match = before.match(/([A-Za-z][A-Za-z']*)$/);
    if (!match) return false;
    const word = match[1];
    const converted = window.AkhorBodol.convertTypedWord(word, settings);
    if (converted === word) return false;

    const range = document.createRange();
    range.setStart(node, offset - word.length);
    range.setEnd(node, offset);
    selection.removeAllRanges();
    selection.addRange(range);
    // insertText keeps the editor's own undo history working.
    const ok = document.execCommand("insertText", false, converted);
    if (!ok) {
      range.deleteContents();
      range.insertNode(document.createTextNode(converted));
      range.setStartAfter(range.endContainer);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return true;
  }

  const TRIGGER_KEYS = new Set([" ", ",", ".", "?", "!", ";", ":", "Tab", "Enter"]);

  document.addEventListener(
    "keydown",
    (event) => {
      if (!settings.enabled) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!TRIGGER_KEYS.has(event.key)) return;
      const el = document.activeElement;
      if (!isEditableField(el)) return;
      // Enter in a single-line input usually submits; convert first,
      // then let the submit happen with the Bangla word in place.
      if (el.isContentEditable) {
        convertWordInContentEditable();
      } else {
        convertWordBeforeCaret(el);
      }
    },
    true
  );

  function toast(message) {
    const existing = document.getElementById("akhor-bodol-toast");
    if (existing) existing.remove();
    const box = document.createElement("div");
    box.id = "akhor-bodol-toast";
    box.textContent = message;
    box.style.cssText = [
      "position:fixed", "left:50%", "bottom:28px",
      "transform:translateX(-50%)", "z-index:2147483647",
      "background:#20303c", "color:#faf1e3",
      "font:600 15px/1.4 'Noto Sans Bengali',system-ui,sans-serif",
      "padding:10px 18px", "border-radius:999px",
      "box-shadow:0 8px 24px rgba(43,26,30,.28)",
      "pointer-events:none"
    ].join(";");
    document.documentElement.appendChild(box);
    setTimeout(() => box.remove(), 1500);
  }

  function convertSelection() {
    const el = document.activeElement;
    const selection = window.getSelection();
    const selectedText = selection ? selection.toString() : "";

    if (el && isEditableField(el) && !el.isContentEditable) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      if (start != null && end != null && end > start) {
        const piece = el.value.slice(start, end);
        const converted = window.AkhorBodol.convert(piece, settings);
        setNativeValue(
          el,
          el.value.slice(0, start) + converted + el.value.slice(end)
        );
        el.setSelectionRange(start, start + converted.length);
        toast("বাংলায় বদলে দেওয়া হয়েছে");
        return { ok: true };
      }
      // No selection inside the field: convert the whole field.
      if (el.value.trim()) {
        setNativeValue(el, window.AkhorBodol.convert(el.value, settings));
        toast("পুরো লেখাটা বাংলায় বদলে দেওয়া হয়েছে");
        return { ok: true };
      }
    }

    if (selectedText.trim()) {
      if (el && el.isContentEditable && isEditableField(el)) {
        const converted = window.AkhorBodol.convert(selectedText, settings);
        document.execCommand("insertText", false, converted);
        toast("বাংলায় বদলে দেওয়া হয়েছে");
        return { ok: true };
      }
      // Read-only page text: convert and copy, so it can be pasted anywhere.
      const converted = window.AkhorBodol.convert(selectedText, settings);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(converted).catch(() => {});
      }
      toast("বাংলা লেখাটা কপি করা হয়েছে");
      return { ok: true, copied: true };
    }

    toast("আগে কিছু লেখা সিলেক্ট করুন");
    return { ok: false };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message) return;
    if (message.type === "AKHOR_BODOL_TOAST") {
      toast(message.enabled ? "অক্ষরবদল চালু" : "অক্ষরবদল বন্ধ");
      sendResponse({ ok: true });
    }
    if (message.type === "AKHOR_BODOL_CONVERT_SELECTION") {
      sendResponse(convertSelection());
    }
  });
})();
