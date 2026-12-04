// Generates api/db.json for json-server: run `npm run seed`.
// Jobs are built from role templates with a fixed random seed, so every run gives the same
// jobs. Only postedAt changes: it is counted back from today (or SEED_DATE=YYYY-MM-DD),
// so "Posted 2 days ago" and "new this week" stay meaningful.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const JOB_COUNT = 42;
const today = process.env.SEED_DATE ? new Date(`${process.env.SEED_DATE}T12:00:00Z`) : new Date();

// mulberry32: a tiny deterministic PRNG.
function random(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = random(9);
const pick = (list) => list[Math.floor(rng() * list.length)];
const between = (min, max, step = 1) => min + step * Math.floor(rng() * ((max - min) / step + 1));

function daysAgo(days) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const companies = [
  {
    id: 1, name: "Nova Labs", logo: "nova-labs", tone: "dark", type: "Product startup", size: "25–50 people",
    pitch: "building a collaborative analytics tool for small product teams",
    about: "A product startup from Kyiv that helps small teams understand their users. Remote-first since day one, with a small office for in-person workshops."
  },
  {
    id: 2, name: "Kyiv Cloud", logo: "kyiv-cloud", tone: "light", type: "Cloud infrastructure", size: "50–100 people",
    pitch: "running a managed cloud platform for Ukrainian businesses",
    about: "A cloud provider with data centres in Kyiv and Lviv. The team builds the control panel, billing and the automation behind it."
  },
  {
    id: 3, name: "Pixelforge", logo: "pixelforge", tone: "gray", type: "Design studio", size: "10–25 people",
    pitch: "designing and building websites and apps for European startups",
    about: "A small studio that takes products from the first sketch to release. Designers and developers work in the same squads."
  },
  {
    id: 4, name: "TestHive", logo: null, tone: "dark", type: "QA services", size: "25–50 people",
    pitch: "testing fintech and e-commerce products for clients in the EU",
    about: "A QA company that builds test automation for its clients and keeps release pipelines green."
  },
  {
    id: 5, name: "Cloudway", logo: "cloudway", tone: "light", type: "DevOps platform", size: "50–100 people",
    pitch: "making deployments boring for hundreds of engineering teams",
    about: "A DevOps platform that turns a repository into a running service in minutes. Most of the team works remotely."
  },
  {
    id: 6, name: "Startly", logo: null, tone: "gray", type: "Product startup", size: "10–25 people",
    pitch: "helping first-time founders plan and launch their products",
    about: "An early-stage startup with a planning tool for founders. Small team, short feedback loops and real ownership."
  },
  {
    id: 7, name: "Datalane", logo: null, tone: "dark", type: "Data analytics", size: "25–50 people",
    pitch: "turning logistics data into daily decisions for retailers",
    about: "An analytics company that builds dashboards and forecasts for retail and logistics clients."
  },
  {
    id: 8, name: "Greenbyte", logo: null, tone: "light", type: "Climate tech", size: "10–25 people",
    pitch: "measuring the energy use of buildings in real time",
    about: "A climate-tech startup that connects building sensors to a simple web app for facility managers."
  }
];

const roles = [
  {
    title: "Frontend Developer (React)", noun: "a frontend developer", skill: "React", stack: ["React", "TypeScript"],
    duty: "own the main dashboard: from component architecture to performance and accessibility",
    requirements: ["TypeScript and modern tooling", "Experience with REST / GraphQL APIs", "Comfortable with code review and tests"]
  },
  {
    title: "Go Backend Engineer", noun: "a Go backend engineer", skill: "Go", stack: ["Go", "PostgreSQL"],
    duty: "design the services behind the product and keep them fast and reliable",
    requirements: ["Solid SQL and PostgreSQL", "Experience with REST and gRPC APIs", "Docker and CI pipelines"]
  },
  {
    title: "UI/UX Designer", noun: "a UI/UX designer", skill: "product design", stack: ["Figma", "Research"],
    duty: "shape new features from user interviews to polished Figma prototypes",
    requirements: ["A portfolio with shipped products", "Design systems in Figma", "User research and usability testing"]
  },
  {
    title: "QA Automation Engineer", noun: "a QA automation engineer", skill: "test automation", stack: ["Python", "Selenium"],
    duty: "build and maintain the automated test suite for web and API",
    requirements: ["Python or TypeScript for tests", "Selenium or Playwright", "Testing REST APIs"]
  },
  {
    title: "DevOps Engineer", noun: "a DevOps engineer", skill: "DevOps", stack: ["Kubernetes", "AWS"],
    duty: "run the infrastructure and make releases fast and safe",
    requirements: ["Kubernetes in production", "Terraform or another IaC tool", "Monitoring with Prometheus and Grafana"]
  },
  {
    title: "Product Manager", noun: "a product manager", skill: "product management", stack: ["Roadmap", "Analytics"],
    duty: "decide what the team builds next and measure whether it worked",
    requirements: ["Product discovery and roadmapping", "Working with analytics and experiments", "Clear written communication"]
  },
  {
    title: "Python Developer", noun: "a Python developer", skill: "Python", stack: ["Python", "Django"],
    duty: "build backend features and data pipelines in Python",
    requirements: ["Django or FastAPI", "Solid SQL", "Writing tests with pytest"]
  },
  {
    title: "Java Engineer", noun: "a Java engineer", skill: "Java", stack: ["Java", "Spring"],
    duty: "develop and scale the core services of the platform",
    requirements: ["Spring Boot", "Messaging with Kafka or RabbitMQ", "Clean code and code review"]
  },
  {
    title: "Full-stack Developer", noun: "a full-stack developer", skill: "web development", stack: ["React", "Node.js"],
    duty: "ship features end to end, from the database to the interface",
    requirements: ["React and TypeScript", "Node.js and PostgreSQL", "Comfortable with code review and tests"]
  },
  {
    title: "Node.js Backend Developer", noun: "a Node.js backend developer", skill: "Node.js", stack: ["Node.js", "AWS"],
    duty: "build the APIs and integrations the product relies on",
    requirements: ["TypeScript on the server", "REST API design", "AWS Lambda or containers"]
  },
  {
    title: "Data Analyst", noun: "a data analyst", skill: "analytics", stack: ["SQL", "Python"],
    duty: "find answers in product data and share them with the team",
    requirements: ["Advanced SQL", "Python for analysis", "Dashboards in Looker or Metabase"]
  },
  {
    title: "Vue.js Developer", noun: "a Vue.js developer", skill: "Vue", stack: ["Vue", "TypeScript"],
    duty: "build the customer-facing web app with Vue and TypeScript",
    requirements: ["Vue 3 and Pinia", "TypeScript and modern tooling", "Accessible, responsive layouts"]
  },
  {
    title: "Mobile Developer (Flutter)", noun: "a Flutter developer", skill: "Flutter", stack: ["Flutter", "Dart"],
    duty: "build the mobile app for iOS and Android from one codebase",
    requirements: ["Flutter and Dart", "Publishing to the App Store and Google Play", "State management with Bloc or Riverpod"]
  },
  {
    title: "Product Designer", noun: "a product designer", skill: "product design", stack: ["Figma", "Prototyping"],
    duty: "design flows that make complex data easy to read",
    requirements: ["A portfolio with web apps", "Prototyping and handoff in Figma", "Working closely with developers"]
  }
];

const levels = ["Junior", "Middle", "Senior"];
const workTypes = ["Remote", "Hybrid", "Onsite"];
const hours = [[40, 40], [30, 40], [20, 30], [10, 15], [20, 20], [35, 40]];
const salaryFrom = { Junior: [1000, 2000], Middle: [2500, 4000], Senior: [4000, 6000] };
const years = { Junior: 1, Middle: 3, Senior: 5 };
const remoteCountries = ["Ukraine", "Poland", "Germany", "United Kingdom", "Portugal"];
const officeCountries = ["Ukraine", "Ukraine", "Poland", "Germany"];
const benefitPool = ["Equity", "Learning budget", "Health insurance", "Paid conferences", "Sport compensation", "Mentoring"];

// The first six match the jobs the static LR2/LR3 pages were designed with.
const fixed = [
  { role: 0, companyId: 1, workType: "Remote", level: "Middle", hours: [30, 40], salary: [3000, 4500], countries: ["Ukraine", "Poland"], days: 2 },
  { role: 1, companyId: 2, workType: "Hybrid", level: "Senior", hours: [40, 40], salary: [4000, 6000], countries: ["Ukraine"], days: 0 },
  { role: 2, companyId: 3, workType: "Remote", level: "Middle", hours: [20, 30], salary: [2500, 3500], countries: ["Ukraine", "Poland", "Germany"], days: 3 },
  { role: 3, companyId: 4, workType: "Onsite", level: "Junior", hours: [10, 15], salary: [1500, 2200], countries: ["Ukraine"], days: 5 },
  { role: 4, companyId: 5, workType: "Remote", level: "Senior", hours: [40, 40], salary: [4500, 6500], countries: ["Ukraine", "Germany", "United Kingdom"], days: 7 },
  { role: 5, companyId: 6, workType: "Hybrid", level: "Middle", hours: [30, 40], salary: [3500, 5000], countries: ["Poland"], days: 7 }
];

function generated(index) {
  const level = pick(levels);
  const workType = pick(workTypes);
  const [from, to] = salaryFrom[level];
  const salaryMin = between(from, to, 250);
  const countries = workType === "Remote"
    ? remoteCountries.filter(() => rng() < 0.5).concat("Ukraine").filter((c, i, all) => all.indexOf(c) === i)
    : [pick(officeCountries)];
  return {
    role: index % roles.length,
    companyId: between(1, companies.length),
    workType,
    level,
    hours: pick(hours),
    salary: [salaryMin, salaryMin + between(500, 2000, 250)],
    countries,
    days: between(0, 45)
  };
}

function jobTitle(role, level, isFixed) {
  return isFixed || level === "Middle" ? role.title : `${level} ${role.title}`;
}

function benefits(workType) {
  const base = workType === "Remote" ? ["Remote-first", "Flexible hours"] : workType === "Hybrid" ? ["Hybrid schedule", "Flexible hours"] : ["Office in the city centre", "Free lunches"];
  const extra = benefitPool.filter(() => rng() < 0.5).slice(0, 2);
  return base.concat(extra.length ? extra : ["Learning budget"]);
}

const jobs = Array.from({ length: JOB_COUNT }, (_, index) => {
  const isFixed = index < fixed.length;
  const spec = isFixed ? fixed[index] : generated(index);
  const role = roles[spec.role];
  const company = companies.find((c) => c.id === spec.companyId);
  const title = jobTitle(role, spec.level, isFixed);
  const [hoursMin, hoursMax] = spec.hours;
  return {
    id: index + 1,
    title,
    companyId: company.id,
    workType: spec.workType,
    level: spec.level,
    stack: role.stack,
    salaryMin: spec.salary[0],
    salaryMax: spec.salary[1],
    hoursMin,
    hoursMax,
    // Stored so json-server can filter on the average (hoursAvg_gte / hoursAvg_lte).
    hoursAvg: (hoursMin + hoursMax) / 2,
    postedAt: daysAgo(spec.days),
    likes: index === 0 ? 24 : between(0, 120),
    countries: spec.countries,
    overview: [
      `${company.name} is ${company.pitch}. As ${role.noun} you will ${role.duty}.`,
      index === 0
        ? "You will work closely with a designer and two backend engineers, ship features every week and take part in planning and code review."
        : "You will join a small cross-functional team, ship every week and take part in planning and reviews."
    ],
    requirements: [`${years[spec.level]}+ years of commercial ${role.skill} experience`, ...role.requirements, "English B1 or higher"],
    benefits: index === 0 ? ["Remote-first", "Flexible hours", "Equity", "Learning budget"] : benefits(spec.workType)
  };
});

const db = {
  jobs,
  companies: companies.map(({ pitch: _pitch, ...company }) => ({
    ...company,
    openRoles: jobs.filter((job) => job.companyId === company.id).length
  })),
  applications: []
};

const file = resolve(import.meta.dirname, "db.json");
writeFileSync(file, `${JSON.stringify(db, null, 2)}\n`);
console.log(`Wrote ${jobs.length} jobs and ${companies.length} companies to ${file} (dates relative to ${daysAgo(0)}).`);
