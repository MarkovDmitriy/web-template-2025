import { ready } from "../main.js";
import { HashRouter } from "../router/HashRouter.js";
import { SentView } from "../views/SentView.js";
import { applicationService } from "../services/ApplicationService.js";
import { jobService } from "../services/JobService.js";

await ready;

const view = new SentView(document.querySelector(".sent"), { applicationService, jobService });

new HashRouter([{ path: "/application/:id", handler: ({ params }) => view.render(params.id) }], { notFound: () => view.notFound() }).start();
