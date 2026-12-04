const loaders = {
  en: () => import("../../i18n/en.json")
};

const ATTRIBUTES = ["aria-label", "placeholder", "alt", "title"];

export class I18n {
  constructor(dictionaries, { fallback = "en" } = {}) {
    this.dictionaries = dictionaries;
    this.fallback = fallback;
    this.lang = fallback;
    this.messages = {};
    this.plural = new Intl.PluralRules(fallback);
  }

  get locale() {
    return this.lang;
  }

  async load(lang = document.documentElement.lang) {
    this.lang = lang in this.dictionaries ? lang : this.fallback;
    this.messages = (await this.dictionaries[this.lang]()).default;
    this.plural = new Intl.PluralRules(this.lang);
  }

  has(key) {
    return this.lookup(key) !== undefined;
  }

  // Plural entries are keyed by Intl.PluralRules category ("one", "few", "other") or exact count ("=0").
  t(key, params = {}) {
    let entry = this.lookup(key);
    if (entry && typeof entry === "object" && "count" in params) {
      entry = entry[`=${params.count}`] ?? entry[this.plural.select(params.count)] ?? entry.other;
    }
    if (typeof entry !== "string") {
      if (import.meta.env?.DEV) {
        console.warn(`[i18n] Missing text for "${key}"`);
      }
      return key;
    }
    return entry.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  apply(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      if (this.has(element.dataset.i18n)) {
        element.textContent = this.t(element.dataset.i18n);
      }
    });
    ATTRIBUTES.forEach((attribute) => {
      root.querySelectorAll(`[data-i18n-${attribute}]`).forEach((element) => {
        const key = element.getAttribute(`data-i18n-${attribute}`);
        if (this.has(key)) {
          element.setAttribute(attribute, this.t(key));
        }
      });
    });
  }

  lookup(key) {
    return key.split(".").reduce((node, part) => node?.[part], this.messages);
  }
}

export const i18n = new I18n(loaders);
export const t = (key, params) => i18n.t(key, params);
