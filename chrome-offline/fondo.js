// Al tocar el ícono de la extensión se abren los juegos en una pestaña (si ya está abierta, la trae al frente).
chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('index.html');
  const [abierta] = await chrome.tabs.query({ url });
  if (abierta) {
    await chrome.tabs.update(abierta.id, { active: true });
    await chrome.windows.update(abierta.windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url });
  }
});
// Al instalarla, abre los juegos una vez para que el usuario empiece a jugar enseguida.
chrome.runtime.onInstalled.addListener((d) => {
  if (d.reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
});
