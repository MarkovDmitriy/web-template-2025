import { t } from "../i18n/I18n.js";

const TYPING_DELAY = 400;

// The filter form <-> page state. Checkboxes and the sort menu apply at once; text and
// number fields apply when typing pauses. The first update of a typing session adds a
// history entry, the rest replace it, so Back returns to the state before typing.
export class FiltersView {
  constructor(form, { onChange }) {
    this.form = form;
    this.onChange = onChange;
    this.more = form.querySelector(".more-filters");
    this.hours = [form.elements.hmin, form.elements.hmax];
    this.hoursError = form.querySelector(".more-filters__error");
    this.timer = null;
    this.typing = false;

    form.addEventListener("change", (event) => {
      if (event.target.matches("[type=checkbox], select")) {
        this.commit();
      }
    });
    form.addEventListener("input", (event) => {
      if (event.target.matches("[type=search], [type=number]")) {
        this.validateHours();
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          this.timer = null;
          this.emit({ replace: this.typing, typing: true });
        }, TYPING_DELAY);
      }
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.commit();
    });
  }

  // Enter or "Show jobs" while a typing update is pending finishes that update in place.
  commit() {
    const pending = this.timer !== null;
    clearTimeout(this.timer);
    this.timer = null;
    this.validateHours();
    this.emit({ replace: pending && this.typing, typing: false });
  }

  emit({ replace, typing }) {
    this.typing = typing;
    this.onChange(this.read(), { replace });
  }

  read() {
    const data = new FormData(this.form);
    const number = (name) => {
      const value = String(data.get(name) ?? "").trim();
      return value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
    };
    return {
      q: String(data.get("q") ?? "").trim(),
      work: data.getAll("work"),
      level: data.getAll("level"),
      stack: data.getAll("stack"),
      min: number("min"),
      hmin: number("hmin"),
      hmax: number("hmax"),
      strict: data.has("strict"),
      sort: data.get("sort")
    };
  }

  render(state, { initial = false } = {}) {
    const { elements } = this.form;
    this.setValue(elements.q, state.q);
    ["work", "level", "stack"].forEach((name) => {
      this.form.querySelectorAll(`[name="${name}"]`).forEach((box) => {
        box.checked = state[name].includes(box.value);
      });
    });
    this.setValue(elements.min, state.min ?? "");
    this.setValue(elements.hmin, state.hmin ?? "");
    this.setValue(elements.hmax, state.hmax ?? "");
    elements.strict.checked = state.strict;
    elements.sort.value = state.sort;
    this.validateHours();
    if (initial && (state.stack.length || state.min !== null || state.hmin !== null || state.hmax !== null || state.strict || state.sort !== "new")) {
      this.more.open = true;
    }
  }

  // Leave a field alone while the user is typing in it, or the caret would jump.
  setValue(input, value) {
    if (input !== document.activeElement && input.value !== String(value)) {
      input.value = value;
    }
  }

  // "from" above "to" marks both fields invalid and the hours filter is not applied.
  validateHours() {
    const [from, to] = this.hours.map((input) => (input.value === "" ? null : Number(input.value)));
    const message = from !== null && to !== null && from > to ? t("jobs.filters.hoursError") : "";
    this.hours.forEach((input) => {
      input.setCustomValidity(message);
      if (message) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
    });
    this.hoursError.textContent = message;
    this.hoursError.hidden = !message;
  }
}
