// Eligibility House Finder: USDA price range math, USDA address checks and bulk checks.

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

  // USDA loan: highest home price that fits USDA's limits.
  // Payment (with tax and insurance) up to 29% of income, all debts up to 41%.
  // The 1% upfront fee is added to the loan. The 0.35% yearly fee is paid monthly.
  function estimate(input, cfg) {
    var income = input.income, debts = input.debts || 0, down = input.down || 0;
    var monthlyIncome = income / 12;
    var budget = Math.min(
      monthlyIncome * cfg.housingRatio,
      monthlyIncome * cfg.totalDebtRatio - debts
    );
    if (budget <= 0) {
      return { maxPrice: 0, monthly: 0, loan: 0, upfrontFee: 0, annualFeeMonthly: 0, down: down, budget: 0 };
    }
    var f = paymentFactor(input.rate, cfg.loanYears);
    var t = (cfg.propertyTaxRate + cfg.insuranceRate) / 12;
    var k = (f + cfg.usdaAnnualFee / 12) * (1 + cfg.usdaUpfrontFee);
    // payment = k * (price - down) + t * price  -> solve for price
    var price = Math.max((budget + k * down) / (k + t), down);
    price = Math.floor(price / 1000) * 1000;
    // Cap at the USDA loan limit so it matches Live Listings.
    var affordable = price, capped = false;
    if (cfg.maxHomePrice && price > cfg.maxHomePrice) { price = cfg.maxHomePrice; capped = true; }
    var base = Math.max(price - down, 0);
    var loan = base * (1 + cfg.usdaUpfrontFee);
    return {
      maxPrice: price,
      monthly: k * base + t * price,
      loan: loan,
      upfrontFee: base * cfg.usdaUpfrontFee,
      annualFeeMonthly: loan * cfg.usdaAnnualFee / 12,
      down: down,
      budget: budget,
      capped: capped,
      affordable: affordable
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { estimate: estimate, paymentFactor: paymentFactor };
    return;
  }

  // ---------- Page ----------

  var cfg = window.SITE_CONFIG;
  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var $ = function (id) { return document.getElementById(id); };

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) ? 0 : v;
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
      return;
    }

    $("max-price").textContent = "Up to " + money.format(res.maxPrice);
    $("monthly").textContent = money.format(res.monthly);
    $("loan").textContent = money.format(res.loan);
    $("down-amt").textContent = res.down > 0 ? money.format(res.down) : "$0";
    $("cap-note").textContent = res.capped ? "Capped at the USDA loan limit of " + money.format(cfg.maxHomePrice) + ". This buyer could afford about " + money.format(res.affordable) + ", but USDA Direct won't lend above the limit." : "";
    $("cap-note").classList.toggle("hidden", !res.capped);
    $("result").classList.remove("hidden");

    $("cta-price").textContent = "Tip: set the max price to " + money.format(res.maxPrice) + " in the search below.";
    $("price-tip").textContent = "In Live Listings, set the max price to " + money.format(res.maxPrice) + ".";
    $("homes").classList.remove("hidden");
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- USDA address check ----------

  // The Census lookup only allows browser calls through a script tag (JSONP).
  var jsonpCount = 0;
  function jsonp(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var name = "usdaCb" + Date.now() + (jsonpCount++);
      var script = document.createElement("script");
      var timer = setTimeout(function () { done(); reject(new Error("timeout")); }, timeoutMs);
      function done() { clearTimeout(timer); delete window[name]; script.remove(); }
      window[name] = function (data) { done(); resolve(data); };
      script.onerror = function () { done(); reject(new Error("network")); };
      script.src = url + "&callback=" + name;
      document.body.appendChild(script);
    });
  }

  // Returns every address the Census lookup matched (can be zero, one or several).
  function geocode(address) {
    var url = cfg.censusGeocoderUrl + "?benchmark=Public_AR_Current&format=jsonp&address=" + encodeURIComponent(address);
    return jsonp(url, 15000).then(function (d) {
      var m = (d && d.result && d.result.addressMatches) || [];
      var seen = {};
      return m.filter(function (a) {
        if (seen[a.matchedAddress]) return false;
        seen[a.matchedAddress] = true;
        return true;
      }).map(function (a) { return { x: a.coordinates.x, y: a.coordinates.y, matched: a.matchedAddress }; });
    });
  }

  // If nothing matched and no state was typed, try again as an Ohio address.
  function geocodeWithOhio(address) {
    return geocode(address).then(function (list) {
      if (list.length || /\b(OH|Ohio)\b/i.test(address)) return list;
      return geocode(address + ", OH");
    });
  }

  // True when the point falls inside a USDA "not eligible" area.
  function inIneligibleArea(pt) {
    var q = cfg.usdaIneligibleLayerUrl + "/query?f=json&returnCountOnly=true&geometryType=esriGeometryPoint" +
      "&inSR=4326&spatialRel=esriSpatialRelIntersects&geometry=" + pt.x + "," + pt.y;
    return fetch(q).then(function (r) {
      if (!r.ok) throw new Error("usda " + r.status);
      return r.json();
    }).then(function (d) {
      if (typeof d.count !== "number") throw new Error("usda bad reply");
      return d.count > 0;
    });
  }

  function showUsda(kind, text, matched) {
    var badge = $("usda-badge");
    badge.className = "usda-badge " + kind;
    badge.textContent = text;
    $("usda-matched").textContent = matched ? "Matched address: " + matched : "";
    $("usda-choices").innerHTML = "";
    $("usda-result").classList.remove("hidden");
  }

  function setBusy(busy) {
    var btn = $("usda-btn");
    btn.disabled = busy;
    btn.textContent = busy ? "Checking..." : "Check address";
  }

  function checkPoint(pt) {
    setBusy(true);
    showUsda("wait", "Checking USDA map...", pt.matched);
    return inIneligibleArea(pt)
      .then(function (ineligible) {
        if (ineligible) showUsda("no", "✕ Not in a USDA eligible area", pt.matched);
        else showUsda("yes", "✓ In a USDA eligible area", pt.matched);
      })
      .catch(serviceDown)
      .then(function () { setBusy(false); });
  }

  function serviceDown() {
    showUsda("warn", "The USDA or Census service didn't answer. Please try again in a minute, or use the USDA eligibility site below.");
  }

  // Several matches: let the person pick the right one instead of guessing.
  function showChoices(list) {
    showUsda("warn", "We found " + list.length + " matching addresses. Click the right one:");
    var box = $("usda-choices");
    list.slice(0, 8).forEach(function (pt) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "usda-choice";
      b.textContent = pt.matched;
      b.addEventListener("click", function () {
        $("usda-address").value = pt.matched;
        checkPoint(pt);
      });
      box.appendChild(b);
    });
  }

  function runUsda(e) {
    e.preventDefault();
    var address = $("usda-address").value.trim();
    if (address.length < 6) { showUsda("warn", "Please enter the street address, plus the city if you know it."); return; }
    setBusy(true);
    showUsda("wait", "Looking up address...");
    geocodeWithOhio(address)
      .then(function (list) {
        if (!list.length) {
          showUsda("warn", "We couldn't find that address. Check the spelling and add the city, like: 2685 Hale Rd, Painesville, OH");
          setBusy(false);
          return;
        }
        if (list.length > 1) { showChoices(list); setBusy(false); return; }
        return checkPoint(list[0]);
      })
      .catch(function () { serviceDown(); setBusy(false); });
  }


  // ---------- Bulk USDA check ----------

  var bulkResults = [];
  var bulkRunning = false;

  function bulkLines() {
    var seen = {};
    return $("bulk-input").value.split(/\r?\n/).map(function (l) {
      return l.replace(/\t+/g, ", ").replace(/\s+/g, " ").replace(/^[,\s]+|[,\s]+$/g, "");
    }).filter(function (l) {
      var k = l.toLowerCase();
      if (l.length < 6 || seen[k]) return false;
      seen[k] = true;
      return true;
    }).slice(0, 300);
  }

  function bulkOne(address, tries) {
    return geocodeWithOhio(address).then(function (list) {
      if (!list.length) return { kind: "warn", text: "Not found", matched: "" };
      if (list.length > 1) return { kind: "warn", text: "Needs city or ZIP", matched: list.length + " matches" };
      return inIneligibleArea(list[0]).then(function (bad) {
        return bad ? { kind: "no", text: "Not eligible", matched: list[0].matched }
                   : { kind: "yes", text: "Eligible", matched: list[0].matched };
      });
    }).catch(function () {
      if (tries < 1) return new Promise(function (r) { setTimeout(r, 2000); }).then(function () { return bulkOne(address, tries + 1); });
      return { kind: "warn", text: "Service busy, try again", matched: "" };
    });
  }

  function bulkSummary(done, total) {
    var c = { yes: 0, no: 0, warn: 0 };
    bulkResults.forEach(function (r) { if (r) c[r.kind]++; });
    $("bulk-summary").textContent = (done < total ? "Checking " + done + " of " + total + "... " : "Done. ") +
      c.yes + " eligible, " + c.no + " not eligible" + (c.warn ? ", " + c.warn + " need a look" : "") + ".";
  }

  function runBulk() {
    if (bulkRunning) return;
    var lines = bulkLines();
    if (!lines.length) { $("bulk-summary").textContent = "Paste at least one address first."; return; }
    bulkRunning = true;
    $("bulk-btn").disabled = true;
    $("bulk-btn").textContent = "Checking...";
    bulkResults = lines.map(function () { return null; });
    var body = $("bulk-rows");
    body.innerHTML = "";
    var rows = lines.map(function (a, i) {
      var tr = document.createElement("tr");
      [String(i + 1), a, "Waiting...", ""].forEach(function (t) {
        var td = document.createElement("td"); td.textContent = t; tr.appendChild(td);
      });
      tr.children[2].className = "bulk-res wait";
      body.appendChild(tr);
      return tr;
    });
    $("bulk-wrap").classList.remove("hidden");
    var next = 0, done = 0;
    bulkSummary(0, lines.length);
    function worker() {
      if (next >= lines.length) return Promise.resolve();
      var i = next++;
      return bulkOne(lines[i], 0).then(function (r) {
        bulkResults[i] = r;
        rows[i].children[2].textContent = (r.kind === "yes" ? "\u2713 " : r.kind === "no" ? "\u2715 " : "") + r.text;
        rows[i].children[2].className = "bulk-res " + r.kind;
        rows[i].children[3].textContent = r.matched;
        done++;
        bulkSummary(done, lines.length);
        return worker();
      });
    }
    Promise.all([worker(), worker(), worker()]).then(function () {
      bulkRunning = false;
      $("bulk-btn").disabled = false;
      $("bulk-btn").textContent = "Check all";
      $("bulk-copy").classList.remove("hidden");
      $("bulk-clear").classList.remove("hidden");
      bulkLast = lines;
    });
  }

  var bulkLast = [];
  function copyBulk() {
    var clean = function (t) { return String(t).replace(/[\t\n]/g, " "); };
    var text = ["Address\tUSDA result\tMatched address"].concat(bulkLast.map(function (a, i) {
      var r = bulkResults[i] || { text: "", matched: "" };
      return clean(a) + "\t" + clean(r.text) + "\t" + clean(r.matched);
    })).join("\n");
    var btn = $("bulk-copy");
    var ok = function () { btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = "Copy results"; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text); ok(); });
    } else { fallbackCopy(text); ok(); }
  }
  function fallbackCopy(text) {
    var t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch (e) {}
    t.remove();
  }
  function clearBulk() {
    if (bulkRunning) return;
    $("bulk-input").value = "";
    $("bulk-rows").innerHTML = "";
    $("bulk-wrap").classList.add("hidden");
    $("bulk-copy").classList.add("hidden");
    $("bulk-clear").classList.add("hidden");
    $("bulk-summary").textContent = "";
  }

  $("bulk-btn").addEventListener("click", runBulk);
  $("bulk-copy").addEventListener("click", copyBulk);
  $("bulk-clear").addEventListener("click", clearBulk);


  // ---------- Tabs ----------

  // Old links (#bulk, #check, #homes ...) still open the right tab.
  var tabOf = { usda: "usda", bulk: "usda", price: "price", check: "price", result: "price", listings: "listings", homes: "listings", home: "home", homeownership: "home" };
  function showTab(name, push) {
    name = tabOf[name] || "usda";
    document.querySelectorAll(".tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".tab-pane").forEach(function (p) {
      p.classList.toggle("active", p.id === "tab-" + name);
    });
    if (push && history.replaceState) history.replaceState(null, "", "#" + name);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tab").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab"), true); });
  });
  $("go-listings").addEventListener("click", function () { showTab("listings", true); });
  window.addEventListener("hashchange", function () { showTab(location.hash.slice(1)); });
  showTab(location.hash.slice(1));

  $("usda-form").addEventListener("submit", runUsda);
  $("scan-form").addEventListener("submit", run);
  // Glasshouse logo shapes ride the 3D rings but always face forward
  (function () {
    var stage = document.querySelector(".atom-stage");
    if (!stage || !window.DOMMatrix || !window.requestAnimationFrame) return;
    var atom = stage.querySelector(".atom");
    var orbs = [].slice.call(stage.querySelectorAll(".orbit")).map(function (orbit, i) {
      var img = document.createElement("img");
      img.src = "assets/glasshouse-icon.png?v=2"; img.alt = ""; img.className = "orb-icon g" + (i + 1);
      stage.appendChild(img);
      return { orbit: orbit, ring: orbit.querySelector(".ring"), img: img };
    });
    function m(el) { var t = getComputedStyle(el).transform; return new DOMMatrix(t && t !== "none" ? t : undefined); }
    function frame() {
      if (stage.offsetParent !== null) {
        var cx = atom.offsetLeft + atom.offsetWidth / 2, cy = atom.offsetTop + atom.offsetHeight / 2;
        var R = atom.offsetWidth / 2, base = m(atom);
        orbs.forEach(function (o) {
          var p = base.multiply(m(o.orbit)).multiply(m(o.ring)).transformPoint(new DOMPoint(0, -R, 0));
          var k = 900 / (900 - p.z);
          o.img.style.transform = "translate(" + (cx + p.x * k) + "px," + (cy + p.y * k) + "px) translate(-50%,-50%) scale(" + (0.75 + 0.35 * k) + ")";
          o.img.classList.toggle("back", p.z < 0);
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
