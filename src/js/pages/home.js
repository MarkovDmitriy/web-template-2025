import { ready } from "../main.js";
import { HomeView } from "../views/HomeView.js";
import { jobService } from "../services/JobService.js";
import { companyService } from "../services/CompanyService.js";

await ready;
new HomeView(document.querySelector(".home"), { jobService, companyService }).render();
