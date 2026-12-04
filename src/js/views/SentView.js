import { StatusView } from "../components/StatusView.js";
import { element, slot } from "../components/template.js";
import { longDate } from "../utils/format.js";
import { t } from "../i18n/I18n.js";

export class SentView {
  constructor(root, { applicationService, jobService }) {
    this.applicationService = applicationService;
    this.jobService = jobService;
    this.card = root.querySelector(".success-card");
    this.status = new StatusView({ host: root.querySelector(".sent__status") });
  }

  async render(id, { focus = false } = {}) {
    this.card.hidden = true;
    this.status.loading({ label: t("sent.loading") });
    let application;
    let job;
    try {
      application = await this.applicationService.get(id, {}, { fresh: true });
      job = await this.jobService.findById(application.jobId);
    } catch (error) {
      if (error.code === "notFound") {
        this.notFound();
      } else {
        this.status.error(error, { title: t("errors.loadApplication"), onRetry: () => this.render(id, { focus: true }) });
      }
      return;
    }
    this.status.done();
    this.fill(application, job);
    this.card.hidden = false;
    if (focus) {
      this.card.querySelector("h1").focus();
    }
  }

  notFound() {
    this.card.hidden = true;
    const link = element("a", "button button--outline button--sm", t("sent.backToJobs"));
    link.href = "jobs.html";
    this.status.empty({ title: t("sent.notFoundTitle"), text: t("sent.notFoundText"), action: link });
  }

  fill(application, job) {
    const link = slot(this.card, "job");
    link.textContent = job.title;
    link.href = `job.html#/item/${encodeURIComponent(job.id)}`;
    slot(this.card, "company").textContent = job.company.name;
    slot(this.card, "name").textContent = application.name;
    slot(this.card, "email").textContent = application.email;
    const date = slot(this.card, "date");
    date.dateTime = application.createdAt;
    date.textContent = longDate(application.createdAt);
  }
}
