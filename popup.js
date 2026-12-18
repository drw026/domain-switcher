const buttonsEl = document.getElementById("buttons");
const messageEl = document.getElementById("message");

document.getElementById("settings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.hidden = false;
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const targets = await loadTargets();

  let current = null;
  try {
    current = tab && tab.url ? new URL(tab.url) : null;
  } catch {
    current = null;
  }
  const usable = current && /^https?:$/.test(current.protocol);
  if (!usable) {
    showMessage("Deze pagina heeft geen http(s)-adres om om te zetten.");
  }

  for (const target of targets) {
    const origin = normalizeDomain(target.domain);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "target";

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = target.label || origin || "(zonder naam)";
    const domain = document.createElement("span");
    domain.className = "domain";
    domain.textContent = origin || "ongeldig domein";
    btn.append(label, domain);

    const sameOrigin = usable && origin === current.origin;
    btn.disabled = !usable || !origin || sameOrigin;
    if (sameOrigin) btn.title = "Je zit al op dit domein";

    btn.addEventListener("click", async () => {
      const newUrl = origin + current.pathname + current.search + current.hash;
      await chrome.tabs.create({
        url: newUrl,
        index: tab.index + 1,
        openerTabId: tab.id
      });
      window.close();
    });

    buttonsEl.appendChild(btn);
  }
}

init();
