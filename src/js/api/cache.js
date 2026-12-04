// Kept in localStorage, so every tab and page of the site shares one cache and a write
// in one tab clears the stale entries for all of them. Without storage, it stays in memory.
const PREFIX = "devjobs:cache:";

export class RequestCache {
  constructor({ ttl = 60_000, storage = null } = {}) {
    this.ttl = ttl;
    this.storage = storage;
    this.memory = new Map();
    this.prune();
  }

  static key(url, params = {}) {
    const query = new URLSearchParams();
    Object.keys(params).sort().forEach((name) => {
      [].concat(params[name]).forEach((value) => query.append(name, value));
    });
    return `${url}?${query}`;
  }

  get(key) {
    const entry = this.read(key);
    if (!entry) {
      return null;
    }
    if (this.expired(entry)) {
      this.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value) {
    const entry = { value, time: Date.now() };
    if (!this.storage) {
      this.memory.set(key, entry);
      return;
    }
    try {
      this.storage.setItem(PREFIX + key, JSON.stringify(entry));
    } catch {
      // Storage full: skip caching this answer.
    }
  }

  delete(key) {
    this.memory.delete(key);
    this.storage?.removeItem(PREFIX + key);
  }

  clear(prefix = "") {
    this.keys().filter((key) => key.startsWith(prefix)).forEach((key) => this.delete(key));
  }

  // Entries left over from earlier visits.
  prune() {
    this.keys().filter((key) => this.expired(this.read(key))).forEach((key) => this.delete(key));
  }

  keys() {
    if (!this.storage) {
      return [...this.memory.keys()];
    }
    return Object.keys(this.storage).filter((key) => key.startsWith(PREFIX)).map((key) => key.slice(PREFIX.length));
  }

  read(key) {
    if (!this.storage) {
      return this.memory.get(key) ?? null;
    }
    try {
      return JSON.parse(this.storage.getItem(PREFIX + key));
    } catch {
      return null;
    }
  }

  expired(entry) {
    return !entry || Date.now() - entry.time > this.ttl;
  }
}

function localStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const requestCache = new RequestCache({ ttl: 60_000, storage: localStore() });
