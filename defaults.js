// Standaardknoppen. Worden gebruikt zolang je zelf nog niets hebt opgeslagen.
const DEFAULT_TARGETS = [
  { label: "Dev", domain: "http://localhost:3000" },
  { label: "Staging", domain: "https://dtc-staging.bikkelhart.dev" }
];

async function loadTargets() {
  const { targets } = await chrome.storage.sync.get("targets");
  return Array.isArray(targets) && targets.length ? targets : DEFAULT_TARGETS;
}

// Maakt van "dtc-staging.bikkelhart.dev" of "localhost:3000/" een nette origin.
function normalizeDomain(input) {
  let value = (input || "").trim();
  if (!value) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/i.test(value);
    value = (isLocal ? "http://" : "https://") + value;
  }
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}
