import { FormView } from "./FormView.js";
import { StatusView } from "../components/StatusView.js";
import { companyLogo } from "../components/CompanyLogo.js";
import { element, slot } from "../components/template.js";
import { hoursRange, postedAgo, salaryRange } from "../utils/format.js";
import { t } from "../i18n/I18n.js";

export class ApplyView {
  constructor(root, { jobService, applicationService }) {
    this.root = root;
    this.jobService = jobService;
    this.summary = root.querySelector(".job-summary");
    this.intro = root.querySelector(".apply__intro");
    this.form = root.querySelector(".apply-form");
    this.status = new StatusView({ host: root.querySelector(".apply__status") });
    this.formView = new FormView(this.form, {
      service: applicationService,
      onSent: (application) => window.location.assign(`sent.html#/application/${encodeURIComponent(application.id)}`)
    });
  }

  async render(id, { focus = false } = {}) {
    this.request?.abort();
    this.request = new AbortController();
    this.hide();
    this.status.loading({ label: t("details.loading") });
    let job;
    try {
      job = await this.jobService.findById(id, { signal: this.request.signal });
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
    this.formView.setJob(job.id);
    this.summary.hidden = false;
    this.intro.hidden = false;
    this.form.hidden = false;
    if (focus) {
      slot(this.root, "title").focus();
    }
  }

  hide() {
    this.summary.hidden = true;
    this.intro.hidden = true;
    this.form.hidden = true;
  }

  notFound() {
    this.request?.abort();
    this.hide();
    const link = element("a", "button button--outline button--sm", t("details.browseJobs"));
    link.href = "jobs.html";
    this.status.empty({ title: t("details.notFoundTitle"), text: t("details.notFoundText"), action: link });
  }

  fill(job) {
    const href = `job.html#/item/${encodeURIComponent(job.id)}`;
    document.title = t("apply.pageTitle", { title: job.title });
    document.querySelector('meta[name="description"]').content = t("apply.metaDescription", { title: job.title, company: job.company.name });
    slot(this.root, "title").textContent = t("apply.title", { title: job.title });

    const crumb = slot(this.root, "crumb");
    crumb.textContent = job.title;
    crumb.href = href;
    slot(this.root, "cancel").href = href;

    const s = this.summary;
    const logo = companyLogo(job.company, { className: "job-summary__logo", lazy: false });
    logo.dataset.slot = "logo";
    slot(s, "logo").replaceWith(logo);
    const link = slot(s, "job-link");
    link.textContent = job.title;
    link.href = href;
    slot(s, "meta").textContent = `${job.company.name} · ${hoursRange(job.hoursMin, job.hoursMax)}`;
    slot(s, "salary").textContent = salaryRange(job.salaryMin, job.salaryMax);
    const posted = slot(s, "posted");
    posted.dateTime = job.postedAt;
    posted.textContent = postedAgo(job.postedAt);
  }
}
