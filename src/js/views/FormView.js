import { t } from "../i18n/I18n.js";

const OPTIONAL = ["phone", "portfolio", "coverLetter"];

// The Apply form: native constraints (required, pattern, maxlength, type) checked on submit,
// errors shown with aria-invalid, then the application is POSTed. On failure nothing typed is lost.
export class FormView {
  constructor(form, { service, onSent }) {
    this.form = form;
    this.service = service;
    this.onSent = onSent;
    this.submit = form.querySelector(".apply-form__submit");
    this.error = form.querySelector(".apply-form__error");
    this.sending = false;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.send();
    });
    // A field marked invalid clears itself as soon as it becomes valid.
    form.addEventListener("input", (event) => this.recheck(event.target));
    form.addEventListener("change", (event) => this.recheck(event.target));
  }

  setJob(id) {
    this.form.elements.jobId.value = id;
  }

  fields() {
    return [...this.form.elements].filter((control) => control.willValidate);
  }

  validate() {
    const invalid = this.fields().filter((control) => !control.checkValidity());
    this.fields().forEach((control) => this.mark(control, invalid.includes(control)));
    return invalid;
  }

  recheck(control) {
    if (control.getAttribute("aria-invalid") === "true") {
      this.mark(control, !control.checkValidity());
    }
  }

  mark(control, invalid) {
    if (invalid) {
      control.setAttribute("aria-invalid", "true");
    } else {
      control.removeAttribute("aria-invalid");
    }
  }

  data() {
    const data = Object.fromEntries(new FormData(this.form));
    delete data.consent;
    Object.keys(data).forEach((key) => {
      data[key] = data[key].trim();
      if (OPTIONAL.includes(key) && data[key] === "") {
        delete data[key];
      }
    });
    return { ...data, jobId: Number(data.jobId), createdAt: new Date().toISOString() };
  }

  async send() {
    if (this.sending) {
      return;
    }
    this.error.textContent = "";
    const invalid = this.validate();
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    this.busy(true);
    try {
      const application = await this.service.create(this.data());
      this.onSent(application);
    } catch {
      this.error.textContent = t("apply.sendError");
      this.busy(false);
    }
  }

  // The button stays focusable while sending; repeated submits are ignored.
  busy(sending) {
    this.sending = sending;
    this.form.setAttribute("aria-busy", String(sending));
    this.submit.setAttribute("aria-disabled", String(sending));
    this.submit.textContent = t(sending ? "apply.sending" : "apply.send");
  }
}
