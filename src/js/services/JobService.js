import { ItemService } from "./ItemService.js";

export const SORTS = {
  new: { _sort: "postedAt", _order: "desc" },
  "salary-desc": { _sort: "salaryMax", _order: "desc" },
  "salary-asc": { _sort: "salaryMin", _order: "asc" }
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class JobService extends ItemService {
  constructor(options) {
    super("jobs", options);
  }

  static toParams(state) {
    const params = { _start: state.from, _limit: state.limit, _expand: "company", ...(SORTS[state.sort] ?? SORTS.new) };
    if (state.q) {
      params.q = state.q;
    }
    if (state.work.length) {
      params.workType = state.work;
    }
    if (state.level.length) {
      params.level = state.level;
    }
    if (state.stack.length) {
      // json-server matches _like against the array joined with commas ("Go,PostgreSQL"),
      // so commas mark the edges of one value: Go must not match Django.
      params.stack_like = `(^|,)(${state.stack.map(escapeRegExp).join("|")})(,|$)`;
    }
    if (state.min !== null) {
      params.salaryMax_gte = state.min;
    }
    Object.assign(params, JobService.hoursParams(state));
    return params;
  }

  // An inverted range (from > to) is invalid and filters nothing.
  static hoursParams({ hmin, hmax, strict }) {
    if (hmin !== null && hmax !== null && hmin > hmax) {
      return {};
    }
    const params = {};
    if (hmin !== null) {
      params[strict ? "hoursMin_gte" : "hoursAvg_gte"] = hmin;
    }
    if (hmax !== null) {
      params[strict ? "hoursMax_lte" : "hoursAvg_lte"] = hmax;
    }
    return params;
  }

  search(state, options) {
    return this.list(JobService.toParams(state), options);
  }

  latest(limit) {
    return this.list({ ...SORTS.new, _limit: limit, _expand: "company" });
  }

  findById(id, options) {
    return this.get(id, { _expand: "company" }, options);
  }

  similar(job, limit = 2) {
    return this.list({ level: job.level, id_ne: job.id, ...SORTS.new, _limit: limit, _expand: "company" });
  }

  countSince(date) {
    return this.count({ postedAt_gte: date });
  }

  // json-server has no atomic increment: count from the server's current value, not a cached one.
  async setLiked(id, liked) {
    const { likes } = await this.get(id, {}, { fresh: true });
    return this.update(id, { likes: Math.max(0, likes + (liked ? 1 : -1)) });
  }
}

export const jobService = new JobService();
