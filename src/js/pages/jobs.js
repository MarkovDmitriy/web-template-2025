import { ready } from "../main.js";
import { HashRouter } from "../router/HashRouter.js";
import { QueryState } from "../utils/queryState.js";
import { ListView } from "../views/ListView.js";
import { FiltersView } from "../views/FiltersView.js";
import { SORTS, jobService } from "../services/JobService.js";

const PAGE_SIZE = 6;
const ALLOWED = {
  work: ["Remote", "Hybrid", "Onsite"],
  level: ["Junior", "Middle", "Senior"]
};

const query = new QueryState({
  q: { type: "string", value: "" },
  work: { type: "list", value: [] },
  level: { type: "list", value: [] },
  stack: { type: "list", value: [] },
  min: { type: "number", value: null },
  hmin: { type: "number", value: null },
  hmax: { type: "number", value: null },
  strict: { type: "flag", value: false },
  sort: { type: "string", value: "new" },
  from: { type: "number", value: 0 }
});

// URLs are typed by people and other pages: drop what the filters can't show.
function sanitize(state) {
  return {
    ...state,
    work: state.work.filter((value) => ALLOWED.work.includes(value)),
    level: state.level.filter((value) => ALLOWED.level.includes(value)),
    min: state.min !== null && state.min >= 0 ? state.min : null,
    hmin: state.hmin !== null && state.hmin >= 0 ? state.hmin : null,
    hmax: state.hmax !== null && state.hmax >= 0 ? state.hmax : null,
    sort: state.sort in SORTS ? state.sort : "new",
    from: Number.isInteger(state.from) && state.from >= 0 ? state.from : 0
  };
}

const listPath = (state) => {
  const search = query.serialize(state);
  return search ? `/list?${search}` : "/list";
};

// The Home search form and links without JS send a plain query (jobs.html?q=react).
function moveSearchToHash() {
  if (window.location.search) {
    const params = new URLSearchParams(window.location.search);
    window.history.replaceState(null, "", `${window.location.pathname}#${listPath(sanitize(query.parse(params)))}`);
  }
}

await ready;
moveSearchToHash();

let router;
let current = null;
let firstRender = true;
let focusResults = false;

const list = new ListView({
  root: document.querySelector(".results"),
  count: document.querySelector(".jobs__count"),
  service: jobService,
  pageSize: PAGE_SIZE,
  href: (state) => `#${listPath(state)}`,
  onOutOfRange: (from) => router.navigate(listPath({ ...current, from }), { replace: true })
});

const filters = new FiltersView(document.querySelector(".filters__form"), {
  onChange: (state, { replace }) => router.navigate(listPath({ ...state, from: 0 }), { replace })
});

router = new HashRouter(
  [
    {
      path: "/list",
      handler: ({ query: params }) => {
        current = sanitize(query.parse(params));
        filters.render(current, { initial: firstRender });
        firstRender = false;
        list.render(current, { focus: focusResults });
        focusResults = false;
      }
    }
  ],
  { fallback: "/list", notFound: () => list.notFound() }
);

document.querySelector(".pagination").addEventListener("click", (event) => {
  focusResults = Boolean(event.target.closest("a"));
});

router.start();
