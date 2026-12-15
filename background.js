const VAULT_PAGE = chrome.runtime.getURL("popup.html");
let vaultWindowId = null;

// Open RKM Vaulter in a standalone window when the toolbar icon is clicked
chrome.action.onClicked.addListener(async () => {
  if (vaultWindowId !== null) {
    try {
      const existing = await chrome.windows.get(vaultWindowId);
      if (existing) {
        await chrome.windows.update(vaultWindowId, { focused: true });
        return;
      }
    } catch {
      vaultWindowId = null;
    }
  }

  const created = await chrome.windows.create({
    url: VAULT_PAGE,
    type: "popup",
    width: 440,
    height: 700
  });
  vaultWindowId = created.id;
});

chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === vaultWindowId) {
    vaultWindowId = null;
  }
});

// Background history capture (respects capture & retention settings from options.html)
chrome.history.onVisited.addListener(async (historyItem) => {
  if (!historyItem.url || !/^https?:\/\//i.test(historyItem.url)) return;

  const settings = await chrome.storage.local.get({
    captureEnabled: true,
    retentionDays: 90,
    capturedHistory: []
  });

  if (!settings.captureEnabled) return;

  const now = Date.now();
  const cutoff = now - settings.retentionDays * 24 * 60 * 60 * 1000;

  const updated = [
    {
      url: historyItem.url,
      title: historyItem.title || historyItem.url,
      visitTime: historyItem.lastVisitTime || now
    },
    ...settings.capturedHistory.filter((entry) => entry.visitTime >= cutoff)
  ];

  await chrome.storage.local.set({ capturedHistory: updated });
});
