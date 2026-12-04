import { cloneTemplate, element, slot } from "./template.js";
import { t } from "../i18n/I18n.js";

// Loading, empty and error states of a list or a page. While a list loads, it holds
// skeleton cards (hidden from screen readers) and `host`, a polite live region, announces it.
// Without a list, the loading state is a status card.
export class StatusView {
  constructor({ host, list = null }) {
    this.host = host;
    this.list = list;
  }

  loading({ label, count = 0 }) {
    if (!this.list) {
      this.host.replaceChildren(this.card({ title: label, text: "", tone: "loading" }));
      return;
    }
    this.list.setAttribute("aria-busy", "true");
    this.list.replaceChildren(
      ...Array.from({ length: count }, () => {
        const item = element("li", "job-list__item");
        item.setAttribute("aria-hidden", "true");
        item.append(cloneTemplate("skeleton-card-template"));
        return item;
      })
    );
    this.host.replaceChildren(element("p", "hidden", label));
  }

  empty({ title, text, action }) {
    this.show(this.card({ title, text, tone: "empty" }), action);
  }

  error(error, { title, onRetry }) {
    const text = t(`errors.${error.code}`, { status: error.status });
    const retry = element("button", "button button--outline button--sm", t("errors.retry"));
    retry.type = "button";
    retry.addEventListener("click", onRetry, { once: true });
    this.show(this.card({ title, text, tone: "error" }), retry);
  }

  done() {
    this.list?.removeAttribute("aria-busy");
    this.host.replaceChildren();
  }

  show(card, action) {
    this.list?.removeAttribute("aria-busy");
    this.list?.replaceChildren();
    if (action) {
      card.append(action);
    }
    this.host.replaceChildren(card);
  }

  card({ title, text, tone }) {
    const card = cloneTemplate("status-template");
    card.classList.add(`status--${tone}`, "anim-appear");
    slot(card, "title").textContent = title;
    slot(card, "text").textContent = text;
    slot(card, "text").hidden = !text;
    return card;
  }
}
