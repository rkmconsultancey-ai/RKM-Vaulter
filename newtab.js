function destination(value) {
  const s = value.trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+([/:?#].*)?$/i.test(s)) return 'https://' + s;
  return 'https://duckduckgo.com/?q=' + encodeURIComponent(s);
}

document.getElementById('searchForm').addEventListener('submit', e => {
  e.preventDefault();
  const url = destination(document.getElementById('query').value);
  if (url) chrome.tabs.update({ url });
});

document.querySelectorAll('[data-url]').forEach(b => {
  b.addEventListener('click', () => chrome.tabs.create({ url: b.dataset.url }));
});

document.getElementById('restore').addEventListener('click', async () => {
  const { lastSession = [] } = await chrome.storage.local.get({ lastSession: [] });
  if (!lastSession.length) {
    document.getElementById('status').textContent = 'No saved session yet. Open the extension menu and choose Save window.';
    return;
  }
  for (const t of lastSession) {
    if (t.url && /^https?:\/\//i.test(t.url)) {
      await chrome.tabs.create({ url: t.url, active: false });
    }
  }
  document.getElementById('status').textContent = 'Restored ' + lastSession.length + ' tabs from your last session.';
});
