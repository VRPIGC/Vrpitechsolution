/**
 * Clean HTML5 History API navigation helper (no `#` hash routes).
 */
export function navigateTo(path: string, replace: boolean = false) {
  if (typeof window === "undefined") return;
  const normalized = path.startsWith("/") ? path : `/${path}`;

  if (window.location.pathname + window.location.search !== normalized) {
    if (replace) {
      window.history.replaceState({}, "", normalized);
    } else {
      window.history.pushState({}, "", normalized);
    }
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
}

