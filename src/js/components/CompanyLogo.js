import { element } from "./template.js";

const files = import.meta.glob("../../assets/img/logos/*.{webp,jpg}", { eager: true, query: "?url", import: "default" });
const SIZES = [64, 128];

const fileUrl = (logo, size, type) => files[`../../assets/img/logos/${logo}-${size}.${type}`];
const srcset = (logo, type) => SIZES.map((size) => `${fileUrl(logo, size, type)} ${size}w`).join(", ");

export function companyLogo(company, { className = "", lazy = true } = {}) {
  if (!company.logo || !fileUrl(company.logo, SIZES[0], "jpg")) {
    const tile = element("span", `company-logo company-logo--${company.tone} ${className}`.trim(), company.name.charAt(0));
    tile.setAttribute("aria-hidden", "true");
    return tile;
  }
  const picture = element("picture", `company-logo ${className}`.trim());
  const source = Object.assign(document.createElement("source"), { type: "image/webp", srcset: srcset(company.logo, "webp"), sizes: "64px" });
  const img = Object.assign(element("img", "company-logo__img"), {
    src: fileUrl(company.logo, SIZES[0], "jpg"),
    srcset: srcset(company.logo, "jpg"),
    sizes: "64px",
    width: 64,
    height: 64,
    alt: "",
    loading: lazy ? "lazy" : "eager"
  });
  picture.append(source, img);
  return picture;
}
