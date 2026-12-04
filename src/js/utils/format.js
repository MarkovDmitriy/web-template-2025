import dayjs from "dayjs";
import { i18n, t } from "../i18n/I18n.js";

const money = (value) => new Intl.NumberFormat(i18n.locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
export const formatNumber = (value) => new Intl.NumberFormat(i18n.locale).format(value);
const number = formatNumber;

export function salaryRange(min, max) {
  return min === max ? money(min) : `${money(min)}–${number(max)}`;
}

export function hoursRange(min, max) {
  return t("common.hours", { range: min === max ? number(min) : `${number(min)}–${number(max)}` });
}

export function postedAgo(date) {
  const days = dayjs().startOf("day").diff(dayjs(date).startOf("day"), "day");
  if (days <= 0) {
    return t("time.today");
  }
  if (days === 1) {
    return t("time.yesterday");
  }
  if (days < 7) {
    return t("time.daysAgo", { count: days });
  }
  return t("time.weeksAgo", { count: Math.floor(days / 7) });
}

export function longDate(date) {
  return new Intl.DateTimeFormat(i18n.locale === "en" ? "en-GB" : i18n.locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
}

export function isoDaysAgo(days) {
  return dayjs().subtract(days, "day").format("YYYY-MM-DD");
}
