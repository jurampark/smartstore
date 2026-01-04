(() => {
  // Prevent multiple reload timers
  if (window.__reloadScheduled) return;

  if (!document.querySelector('a[data-shp-area-id="buy"]')) {
    console.log("Buy button not found, reloading in 0.2 seconds...");
    window.__reloadScheduled = true;
    setTimeout(() => {
      // Ask background script to navigate (behaves more like user action)
      chrome.runtime.sendMessage({ action: "navigate" });
    }, 200);
  } else {
    console.log("Buy button found!");
    // Tell background script to stop monitoring this tab
    chrome.runtime.sendMessage({ action: "found" });
  }
})();
