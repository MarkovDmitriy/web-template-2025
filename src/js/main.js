import "../styles/main.scss";
import { i18n } from "./i18n/I18n.js";

const SOURCE_LANG = "en";

export const ready = i18n.load().then(() => {
  if (i18n.locale !== SOURCE_LANG) {
    i18n.apply();
  }
});
