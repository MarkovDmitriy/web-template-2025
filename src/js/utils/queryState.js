export class QueryState {
  constructor(schema) {
    this.schema = schema;
  }

  defaults() {
    return Object.fromEntries(Object.entries(this.schema).map(([key, { value }]) => [key, structuredClone(value)]));
  }

  parse(query) {
    const params = query instanceof URLSearchParams ? query : new URLSearchParams(query);
    const state = this.defaults();
    Object.entries(this.schema).forEach(([key, { type, value: fallback }]) => {
      if (type === "list") {
        state[key] = params.getAll(key).filter(Boolean);
      } else if (type === "flag") {
        state[key] = params.get(key) === "1";
      } else if (params.has(key) && params.get(key) !== "") {
        const raw = params.get(key).trim();
        state[key] = type === "number" ? QueryState.toNumber(raw, fallback) : raw;
      }
    });
    return state;
  }

  serialize(state) {
    const params = new URLSearchParams();
    Object.entries(this.schema).forEach(([key, { type, value: fallback }]) => {
      const value = state[key];
      if (type === "list") {
        value.forEach((item) => params.append(key, item));
      } else if (type === "flag") {
        if (value) {
          params.set(key, "1");
        }
      } else if (value !== null && value !== "" && value !== fallback) {
        params.set(key, value);
      }
    });
    return params.toString();
  }

  static toNumber(raw, fallback) {
    const number = Number(raw);
    return Number.isFinite(number) ? number : fallback;
  }
}
