// Helper functions to persist activeTabs across service worker restarts
async function getActiveTabs() {
  const result = await chrome.storage.session.get("activeTabs");
  return new Set(result.activeTabs || []);
}

async function setActiveTabs(tabsSet) {
  await chrome.storage.session.set({ activeTabs: [...tabsSet] });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({
    text: "OFF",
  });
  // Initialize storage
  chrome.storage.session.set({ activeTabs: [] });
});

// Restore badge states when service worker restarts
(async () => {
  const activeTabs = await getActiveTabs();
  for (const tabId of activeTabs) {
    chrome.action.setBadgeText({
      tabId: tabId,
      text: "ON",
    });
  }
})();

function injectContentScript(tabId, url) {
  const script = "content_scripts/reload_until_purchase_button.js";

  chrome.scripting.executeScript({
    target: { tabId: tabId },
    files: [script],
  });
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") {
    return;
  }

  const activeTabs = await getActiveTabs();

  // Only act on tabs we're monitoring
  if (!activeTabs.has(tabId)) {
    return;
  }

  // Only act on smartstore pages
  if (!tab.url || !tab.url.includes("smartstore.naver.com")) {
    return;
  }

  injectContentScript(tabId, tab.url);
  // Ensure badge stays ON
  chrome.action.setBadgeText({ tabId: tabId, text: "ON" });
});

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const activeTabs = await getActiveTabs();
  activeTabs.delete(tabId);
  await setActiveTabs(activeTabs);
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener(async (message, sender) => {
  if (!sender.tab) return;

  const tabId = sender.tab.id;
  const activeTabs = await getActiveTabs();

  if (message.action === "navigate") {
    // Only navigate if tab is still being monitored
    if (!activeTabs.has(tabId)) {
      return;
    }

    const url = sender.tab.url.split("?")[0] + "?_t=" + Date.now();
    chrome.tabs.update(tabId, { url: url });
    // Ensure badge stays ON after navigation
    chrome.action.setBadgeText({ tabId: tabId, text: "ON" });
  } else if (message.action === "found") {
    // Buy button found - stop monitoring this tab
    activeTabs.delete(tabId);
    await setActiveTabs(activeTabs);
    chrome.action.setBadgeText({ tabId: tabId, text: "OFF" });
    console.log("Buy button found, stopped monitoring tab:", tabId);
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  const prevState = await chrome.action.getBadgeText({ tabId: tab.id });
  const nextState = prevState === "ON" ? "OFF" : "ON";

  const activeTabs = await getActiveTabs();

  if (nextState === "ON") {
    console.log("start!", tab.id);
    activeTabs.add(tab.id);
    await setActiveTabs(activeTabs);
    chrome.tabs.reload(tab.id);
  } else {
    console.log("stop!", tab.id);
    activeTabs.delete(tab.id);
    await setActiveTabs(activeTabs);
  }

  await chrome.action.setBadgeText({
    tabId: tab.id,
    text: nextState,
  });
});
