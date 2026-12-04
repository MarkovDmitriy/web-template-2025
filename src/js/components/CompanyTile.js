import { cloneTemplate, element, slot } from "./template.js";
import { companyLogo } from "./CompanyLogo.js";
import { t } from "../i18n/I18n.js";

export class CompanyTile {
  static item(company) {
    const tile = cloneTemplate("company-tile-template");
    slot(tile, "logo").append(companyLogo(company));
    slot(tile, "name").textContent = company.name;
    slot(tile, "roles").textContent = t("common.openRolesCount", { count: company.openRoles });
    const item = element("li", "companies__item anim-fade-in");
    item.append(tile);
    return item;
  }
}
