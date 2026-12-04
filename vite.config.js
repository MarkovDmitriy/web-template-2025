import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import { ViteEjsPlugin } from "vite-plugin-ejs";

const root = resolve(import.meta.dirname, "src");

// The static pages are rendered from the json-server data (api/db.json) at build time.
// The shape below is what the EJS templates expect: a company name and a "posted" label.
const db = JSON.parse(readFileSync(resolve(import.meta.dirname, "api/db.json"), "utf8"));
const companies = db.companies;
const companyById = Object.fromEntries(companies.map((company) => [company.id, company]));
const companyByName = Object.fromEntries(companies.map((company) => [company.name, company]));

function postedLabel(date) {
  const days = Math.floor((Date.now() - Date.parse(date)) / 86_400_000);
  if (days < 1) {
    return "Today";
  }
  if (days < 7) {
    return days === 1 ? "Yesterday" : `${days} days ago`;
  }
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
}

const jobs = db.jobs.map((job) => ({ ...job, company: companyById[job.companyId].name, posted: postedLabel(job.postedAt) }));

// Static hosts such as GitHub Pages answer a POST with 405, so forms fall back to GET there.
// The deploy workflow sets STATIC_HOSTING=true; dev, preview and real servers keep POST.
const formMethod = process.env.STATIC_HOSTING === "true" ? "get" : "post";

// Vite does not track .ejs partials, so reload the page when one changes.
const reloadOnPartialChange = {
  name: "reload-on-partial-change",
  configureServer(server) {
    server.watcher.on("change", (file) => {
      if (file.endsWith(".ejs")) {
        server.ws.send({ type: "full-reload" });
      }
    });
  }
};

// Every top-level .html file in src/ is a page of the multi-page build.
const pages = Object.fromEntries(
  readdirSync(root)
    .filter((file) => file.endsWith(".html"))
    .map((file) => [file.replace(/\.html$/, ""), resolve(root, file)])
);

export default defineConfig({
  root,
  // Pages are EJS templates, e.g. <%- include('partials/footer') %>. The sample data and formMethod are available to every page.
  plugins: [ViteEjsPlugin({ jobs, companies, companyByName, formMethod }), reloadOnPartialChange],
  // Relative asset URLs, so the build works under any sub-path (e.g. GitHub Pages /web-2026/).
  base: "./",
  publicDir: resolve(import.meta.dirname, "public"),
  server: { port: 5173, open: true },
  preview: { port: 4173 },
  build: {
    outDir: resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    sourcemap: true,
    // Keep every image as a separate file; inlining small ones as base64 would defeat srcset.
    assetsInlineLimit: 0,
    rollupOptions: { input: pages }
  }
});
