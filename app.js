// Eligibility House Finder: price range math + matching homes.

(function () {
  "use strict";

  // ---------- Price range math ----------

  // Monthly principal + interest for each $1 borrowed.
  function paymentFactor(ratePct, years) {
    var r = ratePct / 100 / 12;
    var n = years * 12;
    if (r === 0) return 1 / n;
    return (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }

  // Returns the highest home price that fits the lender guidelines.
  function estimate(input, cfg) {
    var income = input.income, debts = input.debts || 0, down = input.down || 0;
    var monthlyIncome = income / 12;
    var budget = Math.min(
      monthlyIncome * cfg.housingRatio,
      monthlyIncome * cfg.totalDebtRatio - debts
    );
    if (budget <= 0) {
      return { maxPrice: 0, monthly: 0, loan: 0, downPct: 0, budget: 0 };
    }
    var f = paymentFactor(input.rate, cfg.loanYears);
    var t = (cfg.propertyTaxRate + cfg.insuranceRate) / 12;

    // payment = (f + pmi) * (price - down) + t * price  -> solve for price
    function solve(pmi) {
      return (budget + (f + pmi) * down) / (f + pmi + t);
    }
    var price = solve(0);
    if (down / price < 0.2) price = solve(cfg.pmiRate / 12);
    price = Math.max(price, down); // never below cash on hand

    var loan = Math.max(price - down, 0);
    var pmi = down / price < 0.2 ? cfg.pmiRate / 12 : 0;
    var monthly = (f + pmi) * loan + t * price;
    return {
      maxPrice: Math.floor(price / 1000) * 1000,
      monthly: monthly,
      loan: loan,
      downPct: price > 0 ? down / price : 0,
      budget: budget
    };
  }

  // Sorts homes into "fits" and "stretch" and drops the rest.
  function matchHomes(homes, maxPrice, filters, cfg) {
    var stretchCap = maxPrice * (1 + cfg.stretchPercent);
    return homes
      .filter(function (h) {
        return h.price <= stretchCap &&
          h.beds >= (filters.beds || 0) &&
          (!filters.area || h.area === filters.area);
      })
      .map(function (h) {
        return Object.assign({}, h, { fit: h.price <= maxPrice ? "fits" : "stretch" });
      })
      .sort(function (a, b) { return b.price - a.price; });
  }

  // Lets the math be tested outside the browser.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { estimate: estimate, matchHomes: matchHomes, paymentFactor: paymentFactor };
    return;
  }

  // ---------- Page ----------

  var cfg = window.SITE_CONFIG;
  var homes = [];
  var usingSample = !cfg.listingsUrl;
  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var $ = function (id) { return document.getElementById(id); };

  function loadHomes() {
    var url = cfg.listingsUrl || "data/sample-homes.json";
    return fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error("Listings returned " + r.status);
        return r.json();
      })
      .catch(function () {
        // If the live feed is down, fall back to the sample homes so the page still works.
        usingSample = true;
        return fetch("data/sample-homes.json").then(function (r) { return r.json(); });
      })
      .then(function (list) {
        homes = list;
        var areas = Array.from(new Set(list.map(function (h) { return h.area; }))).sort();
        var select = $("area");
        areas.forEach(function (a) {
          var o = document.createElement("option");
          o.value = a; o.textContent = a;
          select.appendChild(o);
        });
      });
  }

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) ? 0 : v;
  }

  function homeCard(h) {
    var card = document.createElement("article");
    card.className = "home " + h.fit;
    var photo = document.createElement("div");
    photo.className = "photo";
    if (h.photo) {
      photo.style.backgroundImage = "url('" + encodeURI(h.photo) + "')";
    } else {
      photo.textContent = "◆";
    }
    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = h.fit === "fits" ? "Fits budget" : "Stretch";
    photo.appendChild(tag);

    var body = document.createElement("div");
    body.className = "home-body";
    var price = document.createElement("div");
    price.className = "price";
    price.textContent = money.format(h.price);
    var title = document.createElement("div");
    title.className = "title";
    title.textContent = h.title + " · " + h.area;
    var meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = h.beds + " bd · " + h.baths + " ba" + (h.sqft ? " · " + h.sqft.toLocaleString() + " sq ft" : "");
    body.append(price, title, meta);
    card.append(photo, body);
    return card;
  }

  function run(e) {
    e.preventDefault();
    var income = num("income");
    if (income <= 0) {
      $("form-error").textContent = "Please enter your yearly household income.";
      return;
    }
    $("form-error").textContent = "";

    var res = estimate({ income: income, debts: num("debts"), down: num("down"), rate: num("rate") }, cfg);
    if (res.maxPrice <= 0) {
      $("form-error").textContent = "Your monthly debts are too high for a home loan estimate right now. A lender can help you look at options.";
      $("result").classList.add("hidden");
      $("homes").classList.add("hidden");
      return;
    }

    $("max-price").textContent = "Up to " + money.format(res.maxPrice);
    $("monthly").textContent = money.format(res.monthly);
    $("loan").textContent = money.format(res.loan);
    $("down-pct").textContent = (res.downPct * 100).toFixed(1) + "%";
    $("result").classList.remove("hidden");

    var matches = matchHomes(homes, res.maxPrice, { beds: num("beds"), area: $("area").value }, cfg);
    var grid = $("home-grid");
    grid.innerHTML = "";
    matches.forEach(function (h) { grid.appendChild(homeCard(h)); });
    $("match-count").textContent = matches.length;
    $("no-homes").classList.toggle("hidden", matches.length > 0);
    $("source-note").textContent = usingSample
      ? "Showing sample homes. Live listings will appear here once the IDX feed is connected."
      : "Live listings from the MLS.";
    $("homes").classList.remove("hidden");
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("scan-form").addEventListener("submit", run);
  loadHomes();
})();
