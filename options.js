const rowsEl = document.getElementById("rows");
const statusEl = document.getElementById("status");

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = kind || "";
}

function addRow(target = { label: "", domain: "" }) {
  const row = document.createElement("div");
  row.className = "row";

  const label = document.createElement("input");
  label.type = "text";
  label.placeholder = "bijv. Dev";
  label.value = target.label;
  label.className = "label";

  const domain = document.createElement("input");
  domain.type = "text";
  domain.placeholder = "bijv. http://localhost:3000";
  domain.value = target.domain;
  domain.className = "domain";
  domain.addEventListener("input", () => domain.classList.remove("invalid"));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.title = "Verwijderen";
  remove.textContent = "✕";
  remove.addEventListener("click", () => row.remove());

  row.append(label, domain, remove);
  rowsEl.appendChild(row);
  return row;
}

function render(targets) {
  rowsEl.innerHTML = "";
  targets.forEach(addRow);
}

async function save() {
  const targets = [];
  let hasError = false;

  for (const row of rowsEl.querySelectorAll(".row")) {
    const labelInput = row.querySelector(".label");
    const domainInput = row.querySelector(".domain");
    const label = labelInput.value.trim();
    const raw = domainInput.value.trim();
    if (!label && !raw) continue; // lege regel overslaan

    const origin = normalizeDomain(raw);
    if (!origin) {
      domainInput.classList.add("invalid");
      hasError = true;
      continue;
    }
    domainInput.value = origin;
    targets.push({ label: label || origin, domain: origin });
  }

  if (hasError) {
    setStatus("Eén of meer domeinen zijn ongeldig. Controleer de rood gemarkeerde velden.", "error");
    return;
  }
  if (!targets.length) {
    setStatus("Voeg minimaal één knop toe.", "error");
    return;
  }

  await chrome.storage.sync.set({ targets });
  render(targets);
  setStatus("Opgeslagen.", "ok");
}

document.getElementById("add").addEventListener("click", () => {
  addRow().querySelector(".label").focus();
});
document.getElementById("save").addEventListener("click", save);
document.getElementById("reset").addEventListener("click", async () => {
  await chrome.storage.sync.remove("targets");
  render(DEFAULT_TARGETS);
  setStatus("Standaardinstellingen hersteld.", "ok");
});

loadTargets().then(render);
