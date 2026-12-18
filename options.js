const groupsEl = document.getElementById("groups");
const statusEl = document.getElementById("status");

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = kind || "";
}

function addRow(rowsEl, target = { label: "", domain: "" }) {
  const row = document.createElement("div");
  row.className = "row target-row";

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

function addMatcherRow(rowsEl, matcher = { type: "startsWith", value: "" }) {
  const row = document.createElement("div");
  row.className = "row matcher-row";

  const type = document.createElement("select");
  type.className = "match-type";
  for (const t of MATCH_TYPES) {
    const option = document.createElement("option");
    option.value = t.value;
    option.textContent = t.label;
    type.appendChild(option);
  }
  type.value = MATCH_TYPES.some((t) => t.value === matcher.type) ? matcher.type : "startsWith";

  const value = document.createElement("input");
  value.type = "text";
  value.placeholder = "bijv. https://dtc-dealer-portaal";
  value.value = matcher.value || "";
  value.className = "match-value";
  value.addEventListener("input", () => value.classList.remove("invalid"));
  type.addEventListener("change", () => value.classList.remove("invalid"));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.title = "Verwijderen";
  remove.textContent = "✕";
  remove.addEventListener("click", () => row.remove());

  row.append(type, value, remove);
  rowsEl.appendChild(row);
  return row;
}

function addGroup(group = { name: "", targets: [], matchers: [] }) {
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

  const matcherTitle = document.createElement("h3");
  matcherTitle.className = "section-title";
  matcherTitle.textContent = "URL's zonder knop";

  const matcherHint = document.createElement("p");
  matcherHint.className = "section-hint";
  matcherHint.textContent =
    "Toon deze groep ook op pagina's waarvan de URL hiermee overeenkomt, zonder er een knop voor te maken.";

  const matcherHead = document.createElement("div");
  matcherHead.className = "row head matcher-row";
  matcherHead.innerHTML = "<span>Type</span><span>URL</span><span></span>";

  const matcherRowsEl = document.createElement("div");
  matcherRowsEl.className = "rows matcher-rows";

  const addMatcherBtn = document.createElement("button");
  addMatcherBtn.type = "button";
  addMatcherBtn.className = "secondary";
  addMatcherBtn.textContent = "+ URL toevoegen";
  addMatcherBtn.addEventListener("click", () => {
    addMatcherRow(matcherRowsEl).querySelector(".match-value").focus();
  });

  card.append(
    header, head, rowsEl, addBtn,
    matcherTitle, matcherHint, matcherHead, matcherRowsEl, addMatcherBtn
  );
  groupsEl.appendChild(card);

  const targets = Array.isArray(group.targets) ? group.targets : [];
  if (targets.length) targets.forEach((t) => addRow(rowsEl, t));
  else addRow(rowsEl);

  const matchers = Array.isArray(group.matchers) ? group.matchers : [];
  matchers.forEach((m) => addMatcherRow(matcherRowsEl, m));

  return card;
}

function render(groups) {
  groupsEl.innerHTML = "";
  groups.forEach((g) => addGroup(g));
}

async function save() {
  const groups = [];
  let invalidDomain = false;
  let invalidMatcher = false;
  let missingName = false;

  for (const card of groupsEl.querySelectorAll(".group")) {
    const nameInput = card.querySelector(".group-name");
    const name = nameInput.value.trim();
    const targets = [];
    const matchers = [];

    for (const row of card.querySelectorAll(".row.target-row")) {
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

    for (const row of card.querySelectorAll(".row.matcher-row:not(.head)")) {
      const type = row.querySelector(".match-type").value;
      const valueInput = row.querySelector(".match-value");
      let value = valueInput.value.trim();
      if (!value) continue; // lege regel overslaan

      if (type === "exact") {
        const origin = normalizeDomain(value);
        if (!origin) {
          valueInput.classList.add("invalid");
          invalidMatcher = true;
          continue;
        }
        value = origin;
        valueInput.value = origin;
      }
      matchers.push({ type, value });
    }

    if (!name && !targets.length && !matchers.length) continue; // lege groep overslaan
    if (!name) {
      nameInput.classList.add("invalid");
      missingName = true;
      continue;
    }
    groups.push({ name, targets, matchers });
  }

  if (invalidDomain) {
    setStatus("Eén of meer domeinen zijn ongeldig. Controleer de rood gemarkeerde velden.", "error");
    return;
  }
  if (invalidMatcher) {
    setStatus("Eén of meer URL's zonder knop zijn ongeldig. Controleer de rood gemarkeerde velden.", "error");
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
