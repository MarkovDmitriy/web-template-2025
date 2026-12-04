import { element } from "./template.js";
import { t } from "../i18n/I18n.js";

const GAP = "gap";

// Pages are views of a position in the list: page n starts at item (n - 1) * limit.
// A position between pages (from=5) still works: the arrows move by one page from it.
export class Paginator {
  constructor(nav) {
    this.nav = nav;
    this.list = nav.querySelector(".pagination__list");
  }

  // First, last, and the pages next to the current one; "…" for the rest: 1 … 4 5 6 … 9.
  static pages(page, pages) {
    const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [GAP, n] : [n]));
  }

  render({ from = 0, limit = 1, total = 0, href }) {
    const pages = Math.ceil(total / limit);
    this.nav.hidden = pages <= 1;
    if (pages <= 1) {
      this.list.replaceChildren();
      return;
    }
    const page = Math.floor(from / limit) + 1;
    const items = Paginator.pages(page, pages).map((n) => {
      if (n === GAP) {
        const gap = element("span", "pagination__gap", "…");
        gap.setAttribute("aria-hidden", "true");
        return gap;
      }
      const link = this.link(href((n - 1) * limit), String(n), n === page ? "pagination__link--active" : "");
      if (n === page) {
        link.setAttribute("aria-current", "page");
      }
      return link;
    });
    const prev = from > 0 ? this.link(href(Math.max(0, from - limit)), "<", "pagination__link--prev", t("jobs.pagination.prev")) : this.disabled("<", "pagination__link--prev");
    const next = from + limit < total ? this.link(href(from + limit), ">", "pagination__link--next", t("jobs.pagination.next")) : this.disabled(">", "pagination__link--next");
    this.list.replaceChildren(...[prev, ...items, next].map((child) => {
      const item = element("li", "pagination__item");
      item.append(child);
      return item;
    }));
  }

  link(href, text, modifier, label) {
    const link = element("a", `pagination__link ${modifier}`.trim(), text);
    link.href = href;
    if (label) {
      link.setAttribute("aria-label", label);
    }
    return link;
  }

  // An unavailable arrow is not a link at all: an <a> without href can't carry aria-disabled.
  disabled(text, modifier) {
    const span = element("span", `pagination__link ${modifier} pagination__link--disabled`, text);
    span.setAttribute("aria-hidden", "true");
    return span;
  }
}
