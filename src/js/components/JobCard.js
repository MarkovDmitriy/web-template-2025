import { cloneTemplate, element, slot } from "./template.js";
import { companyLogo } from "./CompanyLogo.js";
import { hoursRange, postedAgo, salaryRange } from "../utils/format.js";

const FULL_TIME_HOURS = 35;

export class JobCard {
  static create(job) {
    const card = cloneTemplate("job-card-template");
    slot(card, "logo").append(companyLogo(job.company));
    card.querySelector(".job-card__link").href = `job.html#/item/${encodeURIComponent(job.id)}`;
    slot(card, "title").textContent = job.title;
    slot(card, "company").textContent = job.company.name;
    slot(card, "hours").textContent = hoursRange(job.hoursMin, job.hoursMax);
    slot(card, "employment").content = job.hoursAvg >= FULL_TIME_HOURS ? "FULL_TIME" : "PART_TIME";
    slot(card, "tags").before(...JobCard.location(job));
    slot(card, "tags").append(...JobCard.tags(job));
    slot(card, "salary-min").content = job.salaryMin;
    slot(card, "salary-max").content = job.salaryMax;
    slot(card, "salary").textContent = salaryRange(job.salaryMin, job.salaryMax);
    const posted = slot(card, "posted");
    posted.dateTime = job.postedAt;
    posted.textContent = postedAgo(job.postedAt);
    return card;
  }

  static tags(job) {
    const workType = element("li", job.workType === "Remote" ? "tag tag--remote" : "tag", job.workType);
    const level = element("li", "tag tag--level", job.level);
    level.setAttribute("itemprop", "experienceRequirements");
    const skills = job.stack.map((skill) => {
      const tag = element("li", "tag", skill);
      tag.setAttribute("itemprop", "skills");
      return tag;
    });
    return [workType, level, ...skills];
  }

  // schema.org location: applicant countries for remote jobs, office countries otherwise.
  static location(job) {
    if (job.workType === "Remote") {
      const type = JobCard.meta("jobLocationType", "TELECOMMUTE");
      const countries = job.countries.map((country) => JobCard.scope("applicantLocationRequirements", "Country", JobCard.meta("name", country)));
      return [type, ...countries];
    }
    return job.countries.map((country) =>
      JobCard.scope("jobLocation", "Place", JobCard.scope("address", "PostalAddress", JobCard.meta("addressCountry", country)))
    );
  }

  static scope(prop, type, child) {
    const span = element("span");
    span.setAttribute("itemprop", prop);
    span.setAttribute("itemscope", "");
    span.setAttribute("itemtype", `https://schema.org/${type}`);
    span.append(child);
    return span;
  }

  static meta(prop, content) {
    const meta = document.createElement("meta");
    meta.setAttribute("itemprop", prop);
    meta.content = content;
    return meta;
  }

  static item(job) {
    const item = element("li", "job-list__item anim-slide-up");
    item.append(JobCard.create(job));
    return item;
  }
}
