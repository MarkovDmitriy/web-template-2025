// Only hashes starting with "/" are routes. In-page links ("#main", "#overview") scroll
// to their target without replacing the route in the URL.
const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";

export class HashRouter {
  // Without a fallback, a page opened with no route counts as not found.
  constructor(routes, { fallback = null, notFound } = {}) {
    this.routes = routes.map(({ path, handler }) => ({
      handler,
      keys: [...path.matchAll(/:(\w+)/g)].map(([, key]) => key),
      pattern: new RegExp(`^${path.replace(/:\w+/g, "([^/]+)")}$`)
    }));
    this.fallback = fallback;
    this.notFound = notFound;
  }

  start() {
    window.addEventListener("hashchange", () => this.resolve());
    document.addEventListener("click", (event) => this.followInPageLink(event));
    this.resolve();
  }

  current() {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("/")) {
      return null;
    }
    const [path, query = ""] = hash.split("?");
    return { path, query: new URLSearchParams(query) };
  }

  resolve() {
    const route = this.current();
    if (!route) {
      if (window.location.hash) {
        return;
      }
      if (this.fallback) {
        this.navigate(this.fallback, { replace: true });
      } else {
        this.notFound?.("");
      }
      return;
    }
    for (const { pattern, keys, handler } of this.routes) {
      const match = route.path.match(pattern);
      if (match) {
        const params = Object.fromEntries(keys.map((key, index) => [key, decodeURIComponent(match[index + 1])]));
        handler({ params, query: route.query, path: route.path });
        return;
      }
    }
    this.notFound?.(route.path);
  }

  navigate(path, { replace = false } = {}) {
    if (replace) {
      window.history.replaceState(window.history.state, "", `#${path}`);
      this.resolve();
    } else if (window.location.hash !== `#${path}`) {
      window.location.hash = path;
    }
  }

  followInPageLink(event) {
    const link = event.target.closest('a[href^="#"]');
    const href = link?.getAttribute("href") ?? "";
    if (!link || href === "#" || href.startsWith("#/")) {
      return;
    }
    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!target) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView();
    if (!target.matches(FOCUSABLE)) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });
  }
}
