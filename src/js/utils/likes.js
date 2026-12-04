// Jobs this browser has liked, shared by all tabs through localStorage.
const KEY = "devjobs:liked";

export class LikeStore {
  constructor(storage) {
    this.storage = storage;
  }

  ids() {
    try {
      const ids = JSON.parse(this.storage?.getItem(KEY) ?? "[]");
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch {
      return [];
    }
  }

  has(id) {
    return this.ids().includes(String(id));
  }

  set(id, liked) {
    const ids = this.ids().filter((item) => item !== String(id));
    if (liked) {
      ids.push(String(id));
    }
    try {
      this.storage?.setItem(KEY, JSON.stringify(ids));
    } catch {
      // Storage full or disabled: the like is not remembered after a reload.
    }
  }

  // Another tab liked or unliked a job.
  onChange(listener) {
    window.addEventListener("storage", (event) => {
      if (event.key === KEY) {
        listener();
      }
    });
  }
}

function localStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const likeStore = new LikeStore(localStore());
