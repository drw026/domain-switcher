const DEFAULT_GROUPS = [
  {
    name: "Standaard",
    targets: [
      { label: "Local", domain: "http://localhost" },
      { label: "Staging", domain: "https://staging.domain.com" },
      { label: "Production", domain: "https://www.domain.com" }
    ]
  }
];

async function loadGroups() {
  const { groups, targets } = await chrome.storage.sync.get(["groups", "targets"]);
  if (Array.isArray(groups) && groups.length) return groups;

  if (Array.isArray(targets) && targets.length) {
    return [{ name: "Standaard", targets }];
  }
  return DEFAULT_GROUPS;
}

function findMatchingGroups(groups, origin) {
  if (!origin) return [];
  return groups.filter(
    (group) =>
      Array.isArray(group.targets) &&
      group.targets.some((t) => normalizeDomain(t.domain) === origin)
  );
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
