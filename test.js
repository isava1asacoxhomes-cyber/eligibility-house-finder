// Run with: node test.js
const assert = require("assert");
global.window = {};
require("./config.js");
const cfg = window.SITE_CONFIG;
const { estimate, paymentFactor } = require("./app.js");

const r = estimate({ income: 75000, debts: 400, down: 0, rate: 6.5 }, cfg);
console.log("USDA 75k income, $400 debts, $0 down, 6.5%:", r.maxPrice, "monthly", Math.round(r.monthly), "loan", Math.round(r.loan));
// Budget: min(29% of 6250 = 1812.50, 41% of 6250 - 400 = 2162.50) = 1812.50
assert.strictEqual(Math.round(r.budget * 100) / 100, 1812.5, "USDA 29% limit");
assert(r.monthly <= r.budget && r.budget - r.monthly < 10, "payment should be just under budget");
assert.strictEqual(Math.round(r.loan), Math.round(r.maxPrice * 1.01), "1% fee added to loan, no down payment");
// Hand check of the payment
const L = r.maxPrice * 1.01, f = paymentFactor(6.5, 30);
const hand = L * f + L * 0.0035 / 12 + r.maxPrice * 0.026 / 12;
assert(Math.abs(hand - r.monthly) < 0.01, "payment math");

// High debts: 41% limit wins
const d = estimate({ income: 75000, debts: 1000, down: 0, rate: 6.5 }, cfg);
assert.strictEqual(Math.round(d.budget * 100) / 100, 1562.5, "USDA 41% limit");

// Down payment raises the price
assert(estimate({ income: 75000, debts: 400, down: 10000, rate: 6.5 }, cfg).maxPrice > r.maxPrice, "down payment helps");

assert.strictEqual(estimate({ income: 30000, debts: 2000, down: 0, rate: 6.5 }, cfg).maxPrice, 0, "too much debt -> 0");
// Cap at the USDA loan limit
const big = estimate({ income: 200000, debts: 0, down: 0, rate: 6.5 }, cfg);
assert.strictEqual(big.maxPrice, 324700, "capped at loan limit");
assert(big.capped && big.affordable > 324700, "shows what they could afford");
assert(big.monthly < big.budget, "capped payment is under budget");
assert(!r.capped, "75k income not capped");
console.log("All checks passed");
