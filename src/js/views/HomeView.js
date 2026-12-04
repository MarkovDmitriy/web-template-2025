import { JobCard } from "../components/JobCard.js";
import { CompanyTile } from "../components/CompanyTile.js";
import { StatusView } from "../components/StatusView.js";
import { formatNumber, isoDaysAgo } from "../utils/format.js";
import { t } from "../i18n/I18n.js";

const LATEST = 4;
const TOP_COMPANIES = 6;
const WEEK = 7;

// Stats, latest jobs and top companies load together; if the API fails, one error
// card with Retry stands in for all three.
export class HomeView {
  constructor(root, { jobService, companyService }) {
    this.jobService = jobService;
    this.companyService = companyService;
    this.stats = root.querySelector(".stats__list");
    this.statValues = Object.fromEntries([...root.querySelectorAll("[data-stat]")].map((node) => [node.dataset.stat, node]));
    this.heading = root.querySelector(".latest-jobs__title");
    this.latest = root.querySelector(".latest-jobs .job-list");
    this.status = new StatusView({ host: root.querySelector(".latest-jobs__status"), list: this.latest });
    this.companies = root.querySelector(".companies");
    this.companyList = root.querySelector(".companies__list");
  }

  async render({ focus = false } = {}) {
    this.status.loading({ label: t("jobs.loading"), count: LATEST });
    this.stats.setAttribute("aria-busy", "true");
    try {
      const [latest, companies, fresh] = await Promise.all([
        this.jobService.latest(LATEST),
        this.companyService.top(TOP_COMPANIES),
        this.jobService.countSince(isoDaysAgo(WEEK - 1))
      ]);
      this.showStats({ jobs: latest.total, companies: companies.total, fresh });
      this.showLatest(latest.items);
      this.companyList.replaceChildren(...companies.items.map((company) => CompanyTile.item(company)));
      this.companies.hidden = companies.items.length === 0;
    } catch (error) {
      this.showStats({});
      this.companies.hidden = true;
      this.status.error(error, { title: t("errors.loadJobs"), onRetry: () => this.render({ focus: true }) });
    }
    if (focus) {
      this.heading.focus();
    }
  }

  showStats(values) {
    this.stats.removeAttribute("aria-busy");
    Object.entries(this.statValues).forEach(([name, node]) => {
      node.textContent = name in values ? formatNumber(values[name]) : "–";
    });
  }

  showLatest(jobs) {
    if (jobs.length) {
      this.status.done();
      this.latest.replaceChildren(...jobs.map((job) => JobCard.item(job)));
    } else {
      this.status.empty({ title: t("home.latest.emptyTitle"), text: t("home.latest.emptyText") });
    }
  }
}
