import { t } from "../i18n/I18n.js";
import { formatNumber } from "../utils/format.js";

// Optimistic like: every click changes the button at once. The server is updated in the
// background, one request at a time, until it matches the last click; if a request fails,
// the button rolls back to the last state the server confirmed and an error is announced.
export class LikeButton {
  constructor(root, { service, store }) {
    this.button = root.querySelector(".like-button");
    this.count = root.querySelector(".like-button__count");
    this.error = root.querySelector(".like-button__error");
    this.service = service;
    this.store = store;
    this.syncing = false;
    this.button.addEventListener("click", () => this.toggle());
    store.onChange(() => this.syncFromOtherTab());
  }

  show(job) {
    this.id = job.id;
    this.liked = this.store.has(job.id);
    this.confirmed = { liked: this.liked, likes: job.likes };
    this.render();
  }

  // The server's count, plus or minus the one change that is still on its way.
  get likes() {
    if (this.liked === this.confirmed.liked) {
      return this.confirmed.likes;
    }
    return Math.max(0, this.confirmed.likes + (this.liked ? 1 : -1));
  }

  render() {
    this.button.setAttribute("aria-pressed", String(this.liked));
    this.button.setAttribute("aria-label", t("details.like", { count: this.likes }));
    this.count.textContent = formatNumber(this.likes);
  }

  toggle() {
    this.error.textContent = "";
    this.liked = !this.liked;
    this.store.set(this.id, this.liked);
    this.render();
    this.sync();
  }

  async sync() {
    if (this.syncing) {
      return;
    }
    this.syncing = true;
    while (this.liked !== this.confirmed.liked) {
      const target = this.liked;
      try {
        const job = await this.service.setLiked(this.id, target);
        this.confirmed = { liked: target, likes: job.likes };
      } catch {
        this.liked = this.confirmed.liked;
        this.store.set(this.id, this.liked);
        this.error.textContent = t("details.likeError");
        break;
      } finally {
        this.render();
      }
    }
    this.syncing = false;
  }

  async syncFromOtherTab() {
    if (this.syncing || this.id === undefined) {
      return;
    }
    this.liked = this.store.has(this.id);
    try {
      const { likes } = await this.service.get(this.id, {}, { fresh: true });
      this.confirmed = { liked: this.liked, likes };
    } catch {
      this.confirmed = { ...this.confirmed, liked: this.liked };
    }
    this.render();
  }
}
