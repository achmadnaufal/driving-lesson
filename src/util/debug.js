let enabled = false;

export function isDebug() {
  return enabled;
}

export function toggleDebug() {
  enabled = !enabled;
  return enabled;
}

export function assertFinite(label, obj) {
  if (!enabled) return;
  for (const k in obj) {
    if (!Number.isFinite(obj[k])) {
      // eslint-disable-next-line no-console
      console.warn(`[debug] ${label}.${k} not finite:`, obj[k]);
    }
  }
}
