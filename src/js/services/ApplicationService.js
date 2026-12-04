import { ItemService } from "./ItemService.js";

export class ApplicationService extends ItemService {
  constructor(options) {
    super("applications", options);
  }
}

export const applicationService = new ApplicationService();
