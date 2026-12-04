import { http } from "../api/http.js";
import { RequestCache, requestCache } from "../api/cache.js";

export class ItemService {
  constructor(resource, { client = http, cache = requestCache } = {}) {
    this.resource = resource;
    this.client = client;
    this.cache = cache;
  }

  get path() {
    return `/${this.resource}`;
  }

  // json-server sends X-Total-Count only for paged (_page, _start) or limited requests.
  async list(params = {}, { signal } = {}) {
    const key = RequestCache.key(this.path, params);
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }
    const response = await this.client.get(this.path, { params, signal });
    const header = response.headers["x-total-count"];
    const result = { items: response.data, total: header === undefined ? response.data.length : Number(header) };
    this.cache.set(key, result);
    return result;
  }

  // `fresh` skips the cache for data that may have changed in another tab, such as likes.
  async get(id, params = {}, { signal, fresh = false } = {}) {
    const url = `${this.path}/${encodeURIComponent(id)}`;
    const key = RequestCache.key(url, params);
    const cached = fresh ? null : this.cache.get(key);
    if (cached) {
      return cached;
    }
    const { data } = await this.client.get(url, { params, signal });
    this.cache.set(key, data);
    return data;
  }

  async count(params = {}) {
    const { total } = await this.list({ ...params, _limit: 1 });
    return total;
  }

  async create(item) {
    const { data } = await this.client.post(this.path, item);
    this.invalidate();
    return data;
  }

  async update(id, patch) {
    const { data } = await this.client.patch(`${this.path}/${encodeURIComponent(id)}`, patch);
    this.invalidate();
    return data;
  }

  invalidate() {
    this.cache.clear(this.path);
  }
}
