export function getApiBaseUrl() {
  // Prefer explicit env var; fall back to existing pattern.
  return import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_BASE || ''
}

