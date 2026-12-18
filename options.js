const groupsEl = document.getElementById("groups");
const statusEl = document.getElementById("status");

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = kind || "";
}

function addRow(rowsEl, target = { label: "", domain: "" }) {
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

function addGroup(group = { name: "", targets: [] }) {
  const card = document.createElement("section");
  card.className = "group";

  const header = document.createElement("div");
  header.className = "group-header";

  const name = document.createElement("input");
  name.type = "text";
  name.placeholder = "Groepsnaam, bijv. DTC Lease";
  name.value = group.name || "";
  name.className = "group-name";
  name.addEventListener("input", () => name.classList.remove("invalid"));

  const removeGroup = document.createElement("button");
  removeGroup.type = "button";
  removeGroup.className = "secondary danger";
  removeGroup.textContent = "Groep verwijderen";
  removeGroup.addEventListener("click", () => card.remove());

  header.append(name, removeGroup);

  const head = document.createElement("div");
  head.className = "row head";
  head.innerHTML = "<span>Label</span><span>Domein</span><span></span>";

  const rowsEl = document.createElement("div");
  rowsEl.className = "rows";

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "secondary";
  addBtn.textContent = "+ Knop toevoegen";
  addBtn.addEventListener("click", () => {
    addRow(rowsEl).querySelector(".label").focus();
  });

  card.append(header, head, rowsEl, addBtn);
  groupsEl.appendChild(card);

  const targets = Array.isArray(group.targets) ? group.targets : [];
  if (targets.length) targets.forEach((t) => addRow(rowsEl, t));
  else addRow(rowsEl);

  return card;
}

function render(groups) {
  groupsEl.innerHTML = "";
  groups.forEach((g) => addGroup(g));
}

async function save() {
  const groups = [];
  let invalidDomain = false;
  let missingName = false;

  for (const card of groupsEl.querySelectorAll(".group")) {
    const nameInput = card.querySelector(".group-name");
    const name = nameInput.value.trim();
    const targets = [];

    for (const row of card.querySelectorAll(".row:not(.head)")) {
      const labelInput = row.querySelector(".label");
      const domainInput = row.querySelector(".domain");
      const label = labelInput.value.trim();
      const raw = domainInput.value.trim();
      if (!label && !raw) continue; // lege regel overslaan

      const origin = normalizeDomain(raw);
      if (!origin) {
        domainInput.classList.add("invalid");
        invalidDomain = true;
        continue;
      }
      domainInput.value = origin;
      targets.push({ label: label || origin, domain: origin });
    }

    if (!name && !targets.length) continue; // lege groep overslaan
    if (!name) {
      nameInput.classList.add("invalid");
      missingName = true;
      continue;
    }
    groups.push({ name, targets });
  }

  if (invalidDomain) {
    setStatus("Eén of meer domeinen zijn ongeldig. Controleer de rood gemarkeerde velden.", "error");
    return;
  }
  if (missingName) {
    setStatus("Geef elke groep een naam.", "error");
    return;
  }
  if (!groups.length || !groups.some((g) => g.targets.length)) {
    setStatus("Voeg minimaal één groep met één knop toe.", "error");
    return;
  }

  await chrome.storage.sync.set({ groups });
  await chrome.storage.sync.remove("targets");
  render(groups);
  setStatus("Opgeslagen.", "ok");
}

document.getElementById("add-group").addEventListener("click", () => {
  addGroup().querySelector(".group-name").focus();
});
document.getElementById("save").addEventListener("click", save);
document.getElementById("reset").addEventListener("click", async () => {
  await chrome.storage.sync.remove(["groups", "targets"]);
  render(DEFAULT_GROUPS);
  setStatus("Standaardinstellingen hersteld.", "ok");
});

loadGroups().then(render);
