import { ready } from "../main.js";
import { HashRouter } from "../router/HashRouter.js";
import { DetailsView } from "../views/DetailsView.js";
import { jobService } from "../services/JobService.js";
import { likeStore } from "../utils/likes.js";

await ready;

const view = new DetailsView(document.querySelector(".job-details"), { service: jobService, likeStore });

new HashRouter([{ path: "/item/:id", handler: ({ params }) => view.render(params.id) }], { notFound: () => view.notFound() }).start();
