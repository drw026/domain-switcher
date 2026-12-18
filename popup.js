const buttonsEl = document.getElementById("buttons");
const messageEl = document.getElementById("message");

document.getElementById("settings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.hidden = false;
}

function createButton(target, tab, current) {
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

  const sameOrigin = origin === current.origin;
  btn.disabled = !origin || sameOrigin;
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

  return btn;
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const groups = await loadGroups();

  let current = null;
  try {
    current = tab && tab.url ? new URL(tab.url) : null;
  } catch {
    current = null;
  }
  const usable = current && /^https?:$/.test(current.protocol);
  const matching = usable ? findMatchingGroups(groups, current.origin) : [];

  if (!matching.length) {
    showMessage("Geen URL beschikbaar");
    return;
  }

  const showHeadings = matching.length > 1;
  for (const group of matching) {
    const section = document.createElement("section");
    section.className = "group";
    if (showHeadings) {
      const heading = document.createElement("h2");
      heading.className = "group-name";
      heading.textContent = group.name || "(naamloze groep)";
      section.appendChild(heading);
    }
    for (const target of group.targets) {
      section.appendChild(createButton(target, tab, current));
    }
    buttonsEl.appendChild(section);
  }
}

init();
