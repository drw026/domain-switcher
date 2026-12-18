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

const MATCH_TYPES = [
  { value: "exact", label: "Exact domein" },
  { value: "startsWith", label: "Begint met" },
  { value: "endsWith", label: "Eindigt op" },
  { value: "contains", label: "Bevat" }
];

const SCHEME_RE = /^[a-z][a-z0-9+.-]*:\/\//i;

function matchesUrl(matcher, url) {
  if (!matcher || !url) return false;
  const raw = (matcher.value || "").trim();
  if (!raw) return false;
  const value = raw.toLowerCase();
  const href = url.href.toLowerCase();

  switch (matcher.type) {
    case "exact":
      return normalizeDomain(raw) === url.origin;
    case "startsWith": {
      if (SCHEME_RE.test(value)) return href.startsWith(value);
      return href.slice(url.protocol.length + 2).startsWith(value);
    }
    case "endsWith": {
      const suffix = value.replace(SCHEME_RE, "").replace(/\/+$/, "");
      return !!suffix && url.hostname.toLowerCase().endsWith(suffix);
    }
    case "contains":
      return href.includes(value);
    default:
      return false;
  }
}

function findMatchingGroups(groups, url) {
  if (!url) return [];
  return groups.filter((group) => {
    const targets = Array.isArray(group.targets) ? group.targets : [];
    const matchers = Array.isArray(group.matchers) ? group.matchers : [];
    return (
      targets.some((t) => normalizeDomain(t.domain) === url.origin) ||
      matchers.some((m) => matchesUrl(m, url))
    );
  });
}

function normalizeDomain(input) {
  let value = (input || "").trim();
  if (!value) return null;
  if (!SCHEME_RE.test(value)) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/i.test(value);
    value = (isLocal ? "http://" : "https://") + value;
  }
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}
