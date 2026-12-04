import { ItemService } from "./ItemService.js";

export class CompanyService extends ItemService {
  constructor(options) {
    super("companies", options);
  }

  top(limit) {
    return this.list({ _sort: "openRoles", _order: "desc", _limit: limit });
  }
}

export const companyService = new CompanyService();
