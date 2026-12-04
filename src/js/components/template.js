import { i18n } from "../i18n/I18n.js";

export function cloneTemplate(id) {
  const template = document.getElementById(id);
  if (!template) {
    throw new Error(`Template #${id} is missing from the page`);
  }
  const fragment = template.content.cloneNode(true);
  i18n.apply(fragment);
  return fragment.firstElementChild;
}

export function slot(root, name) {
  return root.querySelector(`[data-slot="${name}"]`);
}

// <time> needs a valid date, so pages hold an empty slot and get the whole element from JS.
export function timeElement(date, text, itemprop) {
  const time = element("time", "", text);
  time.dateTime = date;
  if (itemprop) {
    time.setAttribute("itemprop", itemprop);
  }
  return time;
}

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}
