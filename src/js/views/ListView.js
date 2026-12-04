import { JobCard } from "../components/JobCard.js";
import { Paginator } from "../components/Paginator.js";
import { StatusView } from "../components/StatusView.js";
import { element } from "../components/template.js";
import { t } from "../i18n/I18n.js";

export class ListView {
  constructor({ root, count, service, pageSize, href, onOutOfRange }) {
    this.heading = root.querySelector(".results__title");
    this.list = root.querySelector(".job-list");
    this.count = count;
    this.service = service;
    this.pageSize = pageSize;
    this.href = href;
    this.onOutOfRange = onOutOfRange;
    this.status = new StatusView({ host: root.querySelector(".results__status"), list: this.list });
    this.paginator = new Paginator(root.querySelector(".pagination"));
  }

  async render(state, { focus = false } = {}) {
    this.request?.abort();
    this.request = new AbortController();
    this.status.loading({ label: t("jobs.loading"), count: this.pageSize });
    let result;
    try {
      result = await this.service.search({ ...state, limit: this.pageSize }, { signal: this.request.signal });
    } catch (error) {
      if (error.code !== "cancelled") {
        this.failed(error, state);
      }
      return;
    }
    const { items, total } = result;
    if (state.from >= total && total > 0) {
      this.onOutOfRange(Math.floor((total - 1) / this.pageSize) * this.pageSize);
      return;
    }
    this.count.textContent = t("jobs.count", { count: total });
    if (items.length) {
      this.status.done();
      this.list.replaceChildren(...items.map((job) => JobCard.item(job)));
    } else {
      this.status.empty({ title: t("jobs.empty.title"), text: t("jobs.empty.text"), action: this.resetLink(t("jobs.empty.reset")) });
    }
    this.paginator.render({ from: state.from, limit: this.pageSize, total, href: (from) => this.href({ ...state, from }) });
    if (focus) {
      this.focus();
    }
  }

  failed(error, state) {
    this.count.textContent = "";
    this.paginator.render({});
    this.status.error(error, { title: t("errors.loadJobs"), onRetry: () => this.render(state, { focus: true }) });
  }

  notFound() {
    this.request?.abort();
    this.count.textContent = "";
    this.paginator.render({});
    this.status.empty({ title: t("errors.pageNotFound"), text: t("errors.pageNotFoundText"), action: this.resetLink(t("jobs.showAll")) });
  }

  resetLink(text) {
    const link = element("a", "button button--outline button--sm", text);
    link.href = "#/list";
    return link;
  }

  // Keyboard and screen reader users land on the new results, not on a link that is gone.
  focus() {
    this.heading.focus({ preventScroll: true });
    this.heading.scrollIntoView({ block: "start" });
  }
}
