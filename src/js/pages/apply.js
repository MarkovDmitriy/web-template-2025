import { ready } from "../main.js";
import { HashRouter } from "../router/HashRouter.js";
import { ApplyView } from "../views/ApplyView.js";
import { jobService } from "../services/JobService.js";
import { applicationService } from "../services/ApplicationService.js";

await ready;

const view = new ApplyView(document.querySelector(".apply"), { jobService, applicationService });

new HashRouter([{ path: "/item/:id", handler: ({ params }) => view.render(params.id) }], { notFound: () => view.notFound() }).start();
