const $ = (id) => document.getElementById(id);
const tabsEl = $("tabs");
const viewport = $("viewport");
const welcome = $("welcome");
const address = $("address");
const status = $("status");

let controller;
let tabs = [];
let activeId = null;
let nextId = 1;

function normalizeInput(value) {
  const input = value.trim();
  if (!input) return null;
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(input)) {
    try { return new URL(input).href; } catch { return null; }
  }
  if (/^(localhost|[\w-]+\.[a-z]{2,})(:\d+)?([/?#].*)?$/i.test(input)) {
    return `https://${input}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(input)}`;
}

function activeTab() {
  return tabs.find((tab) => tab.id === activeId);
}

function renderTabs() {
  tabsEl.innerHTML = "";
  for (const tab of tabs) {
    const button = document.createElement("button");
    button.className = `tab ${tab.id === activeId ? "active" : ""}`;
    button.type = "button";
    const title = document.createElement("span");
    title.className = "tab-title";
    title.textContent = tab.title || "New tab";
    const close = document.createElement("span");
    close.className = "close-tab";
    close.textContent = "×";
    close.title = "Close tab";
    close.addEventListener("click", (event) => {
      event.stopPropagation();
      closeTab(tab.id);
    });
    button.append(title, close);
    button.addEventListener("click", () => switchTab(tab.id));
    tabsEl.append(button);
  }
}

function updateAddress(value = "") {
  address.value = value;
}

function createTab(initialUrl = null) {
  const id = nextId++;
  const iframe = document.createElement("iframe");
  iframe.title = "Scramjet browsing tab";
  iframe.setAttribute("allow", "fullscreen; autoplay; clipboard-read; clipboard-write");
  iframe.referrerPolicy = "no-referrer";
  iframe.style.display = "none";
  viewport.append(iframe);

  const frame = controller.createFrame(iframe);
  const tab = { id, iframe, frame, title: "New tab", url: "" };
  tabs.push(tab);
  switchTab(id);
  if (initialUrl) navigate(initialUrl, tab);
  return tab;
}

function switchTab(id) {
  activeId = id;
  for (const tab of tabs) tab.iframe.style.display = tab.id === id ? "block" : "none";
  const tab = activeTab();
  welcome.classList.toggle("hidden", Boolean(tab?.url));
  updateAddress(tab?.url || "");
  renderTabs();
}

function closeTab(id) {
  const index = tabs.findIndex((tab) => tab.id === id);
  if (index < 0) return;
  tabs[index].iframe.remove();
  tabs.splice(index, 1);
  if (!tabs.length) {
    createTab();
  } else if (activeId === id) {
    switchTab(tabs[Math.max(0, index - 1)].id);
  } else {
    renderTabs();
  }
}

function navigate(value, tab = activeTab()) {
  const url = normalizeInput(value);
  if (!url || !tab) return;
  tab.url = url;
  tab.title = new URL(url).hostname;
  tab.frame.go(url);
  welcome.classList.add("hidden");
  if (tab.id === activeId) updateAddress(url);
  renderTabs();
}

async function boot() {
  try {
    if (!("serviceWorker" in navigator)) {
      throw new Error("This browser does not support service workers. Use localhost or HTTPS.");
    }
    // proxy-bootstrap provides initBootstrap and the Scramjet runtime assets.
    const controller = await window.initBootstrap({
      transport: "libcurl",
      wispPath: "/wisp/"
    });
    window.scramjetController = controller;
    await controller.wait();
    window.__orbitController = controller;
    // Assign after initialization so tab creation can use the ready controller.
    globalThis.orbitController = controller;
    setController(controller);
    status.textContent = "Ready · Scramjet connected to Wisp";
    createTab();
  } catch (error) {
    console.error(error);
    status.textContent = `Startup error: ${error.message}`;
  }
}

function setController(value) {
  controller = value;
}

$("addressForm").addEventListener("submit", (event) => {
  event.preventDefault();
  navigate(address.value);
});
$("heroForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = $("heroAddress").value;
  navigate(value);
});
$("back").addEventListener("click", () => activeTab()?.frame.back());
$("forward").addEventListener("click", () => activeTab()?.frame.forward());
$("reload").addEventListener("click", () => activeTab()?.frame.reload());
$("home").addEventListener("click", () => {
  const tab = activeTab();
  if (tab) {
    tab.url = "";
    tab.title = "New tab";
    tab.iframe.style.display = "none";
    welcome.classList.remove("hidden");
    updateAddress("");
    renderTabs();
  }
});
$("newTab").addEventListener("click", () => createTab());
$("newTabRail").addEventListener("click", () => createTab());
$("fullscreen").addEventListener("click", async () => {
  if (!document.fullscreenElement) await $("viewport").requestFullscreen?.();
  else await document.exitFullscreen?.();
});
document.querySelectorAll("[data-url]").forEach((button) => {
  button.addEventListener("click", () => navigate(button.dataset.url));
});

boot();
