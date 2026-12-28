/* AkhorBodol background: settings, badge, context menu, shortcut. */

const DEFAULTS = { enabled: true, danda: false, banglaDigits: false };

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...stored };
}

async function paintBadge() {
  const { enabled } = await getSettings();
  await chrome.action.setBadgeText({ text: enabled ? "অ" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#e4573d" });
  await chrome.action.setTitle({
    title: enabled
      ? "অক্ষরবদল চালু আছে — বন্ধ করতে ক্লিক করুন"
      : "অক্ষরবদল বন্ধ আছে — চালু করতে ক্লিক করুন"
  });
}

async function toggleEnabled() {
  const settings = await getSettings();
  const enabled = !settings.enabled;
  await chrome.storage.local.set({ enabled });
  await paintBadge();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    chrome.tabs
      .sendMessage(tab.id, { type: "AKHOR_BODOL_TOAST", enabled })
      .catch(() => {});
  }
  return enabled;
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(Object.keys(DEFAULTS));
  const missing = {};
  for (const key of Object.keys(DEFAULTS)) {
    if (stored[key] === undefined) missing[key] = DEFAULTS[key];
  }
  if (Object.keys(missing).length) await chrome.storage.local.set(missing);

  chrome.contextMenus.create({
    id: "akhor-bodol-convert-selection",
    title: "বাংলায় বদলাও",
    contexts: ["selection", "editable"]
  });
  await paintBadge();
});

chrome.runtime.onStartup.addListener(paintBadge);
chrome.storage.onChanged.addListener(paintBadge);

chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-akhor-bodol") toggleEnabled();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "akhor-bodol-convert-selection" || !tab || !tab.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, {
      type: "AKHOR_BODOL_CONVERT_SELECTION"
    });
  } catch (error) {
    // Pages where content scripts cannot run (chrome://, Web Store).
    // Nothing to convert there; stay quiet instead of showing an error.
  }
});
