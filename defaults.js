const DEFAULT_TARGETS = [
  { label: "Local", domain: "http://localhost" },
  { label: "Staging", domain: "https://staging.domain.com" },
  { label: "Production", domain: "https://www.domain.com" }
];

async function loadTargets() {
  const { targets } = await chrome.storage.sync.get("targets");
  return Array.isArray(targets) && targets.length ? targets : DEFAULT_TARGETS;
}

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
