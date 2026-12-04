import { JobCard } from "../components/JobCard.js";
import { LikeButton } from "../components/LikeButton.js";
import { StatusView } from "../components/StatusView.js";
import { companyLogo } from "../components/CompanyLogo.js";
import { element, slot, timeElement } from "../components/template.js";
import { hoursRange, postedAgo, salaryRange } from "../utils/format.js";
import { t } from "../i18n/I18n.js";

const FULL_TIME_HOURS = 35;

export class DetailsView {
  constructor(root, { service, likeStore }) {
    this.root = root;
    this.service = service;
    this.article = root.querySelector(".job");
    this.similar = root.querySelector(".similar-jobs");
    this.similarList = this.similar.querySelector(".job-list");
    this.applyBar = document.querySelector(".apply-bar");
    this.status = new StatusView({ host: root.querySelector(".job-details__status") });
    this.like = new LikeButton(this.article.querySelector(".job__like"), { service, store: likeStore });
  }

  async render(id, { focus = false } = {}) {
    this.request?.abort();
    this.request = new AbortController();
    this.hide();
    this.status.loading({ label: t("details.loading") });
    let job;
    try {
      job = await this.service.findById(id, { fresh: true, signal: this.request.signal });
    } catch (error) {
      if (error.code === "notFound") {
        this.notFound();
      } else if (error.code !== "cancelled") {
        this.status.error(error, { title: t("errors.loadJob"), onRetry: () => this.render(id, { focus: true }) });
      }
      return;
    }
    this.status.done();
    this.fill(job);
    this.article.hidden = false;
    this.applyBar.hidden = false;
    this.like.show(job);
    if (focus) {
      slot(this.article, "title").focus();
    }
    this.renderSimilar(job);
  }

  hide() {
    this.article.hidden = true;
    this.similar.hidden = true;
    this.applyBar.hidden = true;
  }

  notFound() {
    this.request?.abort();
    this.hide();
    const link = element("a", "button button--outline button--sm", t("details.browseJobs"));
    link.href = "jobs.html";
    this.status.empty({ title: t("details.notFoundTitle"), text: t("details.notFoundText"), action: link });
  }

  fill(job) {
    const a = this.article;
    const { company } = job;
    const salary = salaryRange(job.salaryMin, job.salaryMax);
    document.title = t("details.pageTitle", { title: job.title, company: company.name });
    document.querySelector('meta[name="description"]').content = t("details.metaDescription", { title: job.title, company: company.name, salary });

    const crumb = slot(this.root, "crumb");
    crumb.textContent = job.title;
    crumb.href = `job.html#/item/${encodeURIComponent(job.id)}`;

    const logo = companyLogo(company, { className: "job__logo", lazy: false });
    logo.dataset.slot = "logo";
    slot(a, "logo").replaceWith(logo);
    slot(a, "title").textContent = job.title;
    slot(a, "company").textContent = company.name;
    slot(a, "posted").replaceChildren(timeElement(job.postedAt, postedAgo(job.postedAt), "datePosted"));
    slot(a, "tags").replaceChildren(...JobCard.tags(job));
    slot(a, "employment").content = job.hoursAvg >= FULL_TIME_HOURS ? "FULL_TIME" : "PART_TIME";
    a.querySelectorAll(":scope > [data-location]").forEach((node) => node.remove());
    slot(a, "anchors").before(...JobCard.location(job).map((node) => {
      node.dataset.location = "";
      return node;
    }));

    slot(a, "work-type").textContent = job.workType;
    slot(a, "level").textContent = job.level;
    slot(a, "hours").textContent = hoursRange(job.hoursMin, job.hoursMax);
    slot(a, "salary-min").content = job.salaryMin;
    slot(a, "salary-max").content = job.salaryMax;
    slot(a, "salary").textContent = salary;
    slot(a, "posted-fact").replaceChildren(timeElement(job.postedAt, postedAgo(job.postedAt)));

    slot(a, "overview").replaceChildren(...job.overview.map((text) => element("p", "", text)));
    slot(a, "requirements").replaceChildren(...job.requirements.map((text) => element("li", "job__requirement", text)));
    slot(a, "benefits").replaceChildren(...job.benefits.map((text) => element("li", "job__benefit", text)));

    slot(a, "company-logo").replaceChildren(companyLogo(company));
    slot(a, "company-name").textContent = company.name;
    slot(a, "company-meta").textContent = `${company.type} · ${company.size}`;
    slot(a, "company-about").textContent = company.about;

    slot(this.applyBar, "bar-salary").textContent = salary;
    slot(this.applyBar, "bar-work-type").textContent = job.workType;
    slot(this.applyBar, "apply").href = `apply.html#/item/${encodeURIComponent(job.id)}`;
  }

  // Similar jobs are extra: if they fail to load, the section stays hidden.
  async renderSimilar(job) {
    const anchor = slot(this.article, "similar-anchor");
    try {
      const { items } = await this.service.similar(job);
      this.similarList.replaceChildren(...items.map((item) => JobCard.item(item)));
      this.similar.hidden = items.length === 0;
    } catch {
      this.similar.hidden = true;
    }
    anchor.hidden = this.similar.hidden;
  }
}
