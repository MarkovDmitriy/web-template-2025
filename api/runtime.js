// json-server serves and writes db.runtime.json, a gitignored copy of the seed data, so
// likes and applications never change the committed db.json. An existing copy is kept
// between restarts; `--reset` (also run by `npm run seed`) starts over from db.json.
import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve(import.meta.dirname, "db.json");
const target = resolve(import.meta.dirname, "db.runtime.json");

if (process.argv.includes("--reset") || !existsSync(target)) {
  copyFileSync(source, target);
  console.log("api/db.runtime.json: fresh copy of api/db.json");
}
