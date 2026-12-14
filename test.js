// Run with: node test.js
const assert = require("assert");
global.window = {};
require("./config.js");
const cfg = window.SITE_CONFIG;
const { estimate, matchHomes } = require("./app.js");
const homes = require("./data/sample-homes.json");

const r = estimate({ income: 75000, debts: 400, down: 10000, rate: 6.5 }, cfg);
console.log("75k income, $400 debts, $10k down, 6.5%:", r.maxPrice, "monthly", Math.round(r.monthly));
assert(r.maxPrice > 150000 && r.maxPrice < 260000, "price range looks wrong");
assert(Math.abs(r.monthly - r.budget) < 1, "monthly payment should equal budget");

assert.strictEqual(estimate({ income: 30000, debts: 2000, down: 0, rate: 6.5 }, cfg).maxPrice, 0, "too much debt -> 0");

const m = matchHomes(homes, 200000, { beds: 3, area: "" }, cfg);
assert(m.every(h => h.beds >= 3 && h.price <= 220000), "filter failed");
assert(m.some(h => h.fit === "stretch"), "expected a stretch home");
console.log("matches:", m.map(h => `${h.id}:${h.fit}`).join(" "));
console.log("All checks passed");
