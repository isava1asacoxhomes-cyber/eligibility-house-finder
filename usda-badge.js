/* USDA Eligible badge for Showcase IDX listings (asacoxhomes.com).
   Loaded with one line in Elementor > Custom Code (</body> - End, Entire site):
   <script src="https://isava1asacoxhomes-cyber.github.io/eligibility-house-finder/usda-badge.js" defer></script>
   Shows a green "USDA ELIGIBLE AREA" ribbon on search cards and a badge on listing pages
   when the address is in a USDA eligible area. Shows nothing otherwise. */
(function () {
  if (window.__usdaBadge) return; window.__usdaBadge = true;
  var RULES = { minPrice: 125000, maxPrice: 324700, maxSqft: 2200, maxAcres: 10, type: "Single Family Residence" };
  // Agent tool mode: when this page is shown inside the agent tool (GitHub site),
  // hide the website header, footer and buyer-only buttons. Normal visitors see no change.
  var agent = false;
  try {
    if (window.top !== window.self) {
      if (/[?&]agenttool=1\b/.test(location.search)) sessionStorage.setItem("usdaAgentTool", "1");
      agent = sessionStorage.getItem("usdaAgentTool") === "1";
    }
  } catch (e) {}
  if (agent) {
    document.documentElement.className += " usda-agent-mode";
    var as = document.createElement("style");
    as.textContent = ".usda-agent-mode header.elementor-location-header,.usda-agent-mode footer.elementor-location-footer,.usda-agent-mode .onetap-container-toggle,.usda-agent-mode #onetap-toolbar-panel,.usda-agent-mode #ast-scroll-top,.usda-agent-mode .usda-ok-btn{display:none!important}.usda-agent-mode .site-content article.page{padding-top:0!important}.usda-agent-mode .sidx-main-app-body{padding-top:12px!important}.usda-agent-mode .sidx-search-grid__map{display:none!important}html.usda-agent-mode,.usda-agent-mode body,.usda-agent-mode .site,.usda-agent-mode .site-content,.usda-agent-mode .ast-container,.usda-agent-mode .content-area,.usda-agent-mode .site-main,.usda-agent-mode article,.usda-agent-mode .entry-content,.usda-agent-mode .sidx-main-app-body{background:#0b0f1c!important;color:#e8ecff!important}.usda-agent-mode .sidx-container,.usda-agent-mode .sidx-container *{color:inherit!important;border-color:rgba(0,240,255,.18)!important}.usda-agent-mode .sidx-container{color:#e8ecff!important}.usda-agent-mode .sidx-disclaimer,.usda-agent-mode .sidx-mls-info,.usda-agent-mode .sidx-info-title,.usda-agent-mode small{opacity:.65}.usda-agent-mode .sidx-search-result-grid-item,.usda-agent-mode .sidx-search-result-list-item,.usda-agent-mode .sidx-content,.usda-agent-mode .sidx-details-table-item,.usda-agent-mode .mortgage-calculator,.usda-agent-mode .sidx-floating-menu,.usda-agent-mode .sidx-sort-menu-selection,.usda-agent-mode .sidx-suggestions-input,.usda-agent-mode .sidx-social-search-box,.usda-agent-mode .sidx-walkscore-iframe-cover{background:#121731!important}.usda-agent-mode .sidx-search-result-grid-item{border:1px solid rgba(0,240,255,.22)!important;border-radius:14px!important;overflow:hidden;box-shadow:0 0 18px rgba(0,0,0,.35)}.usda-agent-mode .sidx-search-result-grid-item:hover{border-color:#00f0ff!important;box-shadow:0 0 22px rgba(0,240,255,.25)}.usda-agent-mode .sidx-gallery-position,.usda-agent-mode .sidx-menu-item.sidx-selected{background:#1a2142!important}.usda-agent-mode .sidx-container input,.usda-agent-mode .sidx-container select,.usda-agent-mode .sidx-container textarea{background:#070914!important;color:#e8ecff!important;border:1px solid rgba(0,240,255,.3)!important}.usda-agent-mode .sidx-container input::placeholder,.usda-agent-mode .sidx-container textarea::placeholder{color:#8a93b8!important}.usda-agent-mode .sidx-field{background:#121731!important;border:1px solid rgba(0,240,255,.35)!important}.usda-agent-mode .sidx-actions,.usda-agent-mode .sidx-save-search-pill,.usda-agent-mode .sidx-primary,.usda-agent-mode .sidx-container button.sidx-primary{background:linear-gradient(90deg,rgba(0,240,255,.22),rgba(162,89,255,.22))!important;border:1px solid #00f0ff!important;color:#e8ecff!important}.usda-agent-mode .sidx-container a{color:inherit!important}.usda-agent-mode .sidx-header-link a:hover,.usda-agent-mode .sidx-container a:hover{color:#00f0ff!important}.usda-agent-mode .sidx-ribbon,.usda-agent-mode .usda-ok-badge{color:#fff!important}.usda-agent-mode .sidx-search-result-grid-item:not([data-usda=yes][data-home=ok]),.usda-agent-mode .sidx-search-result-list-item:not([data-usda=yes][data-home=ok]){display:none!important}.usda-agent-mode .sidx-grid>*:has(.sidx-search-result-grid-item):not(:has(.sidx-search-result-grid-item[data-usda=yes][data-home=ok])){display:none!important}.usda-agent-mode .sidx-grid>*:has(.sidx-search-result-grid-item){display:flex!important;flex-direction:column}.usda-agent-mode .sidx-grid>* .sidx-require-auth,.usda-agent-mode .sidx-grid .sidx-require-auth>*{display:flex!important;flex-direction:column;flex:1 1 auto}.usda-agent-mode .sidx-search-result-grid-item{flex:1 1 auto;height:100%;box-sizing:border-box}.usda-agent-mode .sidx-search-result-grid-item>.sidx-content{flex:1 1 auto;display:flex;flex-direction:column}#usda-agent-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;padding:12px 16px;border-radius:12px;background:#0b0f1c;color:#e8ecff;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);border:1px solid #1f9d55}#usda-agent-bar.busy{border-color:#ffb547}.usda-ask-btn{display:inline-block;margin:10px 0 4px 10px;padding:8px 16px;border-radius:999px;border:1px solid #00f0ff;background:linear-gradient(90deg,rgba(0,240,255,.22),rgba(162,89,255,.22));color:#e8ecff!important;font:600 14px/1.2 system-ui,sans-serif;cursor:pointer}.usda-ask-btn:hover{box-shadow:0 0 16px rgba(0,240,255,.4)}#usda-agent-bar.none{border-color:#e74c3c}";
    document.head.appendChild(as);
    // Add the home rules to every listing search Showcase sends.
    var xo = XMLHttpRequest.prototype.open, xs = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) { this.__usdaSearch = /post/i.test(m) && /\/api\/search\/results/.test(u); return xo.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (b) { return xs.call(this, this.__usdaSearch && typeof b === "string" ? ruleSearch(b) : b); };
    if (window.fetch) {
      var fo = window.fetch;
      window.fetch = function (u, o) {
        if (o && typeof o.body === "string" && /post/i.test(o.method || "") && /\/api\/search\/results/.test(String(u && u.url || u))) o = Object.assign({}, o, { body: ruleSearch(o.body) });
        return fo.call(this, u, o);
      };
    }
  }
  // Agent tool home rules: single family, $125,000 to $324,700 (USDA Direct area loan limit), up to 2,200 sq ft, up to 10 acres.
  function ruleSearch(body) {
    try {
      var j = JSON.parse(body);
      j.property_type = [RULES.type];
      j.min_price = Math.max(+j.min_price || 0, RULES.minPrice);
      j.max_price = Math.min(+j.max_price || RULES.maxPrice, RULES.maxPrice);
      j.max_sqft = Math.min(+j.max_sqft || RULES.maxSqft, RULES.maxSqft);
      j.max_acres = Math.min(+j.max_acres || RULES.maxAcres, RULES.maxAcres);
      return JSON.stringify(j);
    } catch (e) { return body; }
  }
  // Badge styles
  var st = document.createElement("style");
  st.textContent = ".usda-ok-ribbon{background:#1f9d55!important;color:#fff!important}\n.usda-ok-badge{display:inline-flex;align-items:center;gap:8px;margin:10px 0 4px;padding:8px 14px;border-radius:999px;background:#1f9d55;color:#fff;font:600 14px/1.2 system-ui,sans-serif;letter-spacing:.02em}\n.usda-ok-btn{display:inline-block;margin:10px 0 4px 10px;padding:8px 14px;border-radius:999px;border:2px solid #1f9d55;color:#1f9d55!important;background:#fff;text-decoration:none!important;font:600 14px/1.2 system-ui,sans-serif}\n.usda-ok-btn:hover{background:#1f9d55;color:#fff!important}\n.usda-ok-note{display:block;margin:2px 0 8px;color:#666;font:12px/1.4 system-ui,sans-serif}";
  document.head.appendChild(st);
  var GEO = "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";
  var USDA = "https://rdgdwe.sc.egov.usda.gov/arcgis/rest/services/Eligibility/Eligibility/MapServer/4/query";
  var KEY = "usdaBadgeCache1", DAYS = 30;
  var cache = {};
  try { cache = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} }
  function norm(s) { return s.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim(); }

  var n = 0;
  function jsonp(url) {
    return new Promise(function (ok, bad) {
      var cb = "usdaBadgeCb" + Date.now() + (n++), s = document.createElement("script");
      var t = setTimeout(function () { end(); bad(); }, 15000);
      function end() { clearTimeout(t); delete window[cb]; s.remove(); }
      window[cb] = function (d) { end(); ok(d); };
      s.onerror = function () { end(); bad(); };
      s.src = url + "&callback=" + cb;
      document.head.appendChild(s);
    });
  }

  // Returns true (eligible), false (not eligible) or null (unsure: skip the badge).
  function check(address, city) {
    var k = norm(address), hit = cache[k];
    if (hit && hit.t > Date.now() - DAYS * 864e5) return Promise.resolve(hit.v);
    return jsonp(GEO + "?benchmark=Public_AR_Current&format=jsonp&address=" + encodeURIComponent(address))
      .then(function (d) {
        var m = (d && d.result && d.result.addressMatches) || [];
        if (m.length > 1 && city) m = m.filter(function (a) { return norm(a.matchedAddress).indexOf(norm(city)) > -1; });
        if (m.length !== 1) return null;
        var c = m[0].coordinates;
        return fetch(USDA + "?f=json&returnCountOnly=true&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&geometry=" + c.x + "," + c.y)
          .then(function (r) { return r.json(); })
          .then(function (j) { return typeof j.count === "number" ? j.count === 0 : null; });
      })
      .then(function (v) { if (v !== null) { cache[k] = { v: v, t: Date.now() }; save(); } return v; })
      .catch(function () { return null; });
  }

  // Agent tool: read a listing's full details and return why it fails the home rules ("" = passes).
  var HKEY = "usdaHomeCache1", hcache = {};
  try { hcache = JSON.parse(sessionStorage.getItem(HKEY) || "{}"); } catch (e) {}
  function homeWhy(d) {
    var c = {}, g, k;
    for (g in d.categories || {}) for (k in d.categories[g]) c[k] = [].concat(d.categories[g][k]).join(", ");
    var desc = d.description || "", price = +d.price, types = (d.property_type || []).join(", ");
    var sqft = parseFloat(String(d.sqft || c["SqFt Above"] || "").replace(/,/g, "")), acres = parseFloat(d.acres);
    if (!(price >= RULES.minPrice)) return "priced under $125,000";
    if (price > RULES.maxPrice) return "priced over $324,700 (the USDA loan limit)";
    if (types.indexOf(RULES.type) < 0) return "not a single family home";
    if (!(sqft > 0)) return "square feet not listed";
    if (sqft > RULES.maxSqft) return "over 2,200 sq ft";
    if (acres > RULES.maxAcres) return "over 10 acres";
    if (/manufactured|mobile/i.test([c["Style"], c["Construction Details"], c["Foundation"], c["Property Sub Type"], types].join(" "))) return "a mobile or manufactured home";
    var pf = c["Pool Features"] || "", above = /above[\s-]?ground/i.test(pf);
    if (/in[\s-]?ground/i.test(pf) || /\bin[\s-]?ground (swimming )?pool/i.test(desc)) return "has an in-ground pool";
    if ((/^yes/i.test(c["Private Pool"] || "") || /private/i.test(pf)) && !above) return "has a private pool that isn't above ground";
    if (!pf && !c["Private Pool"] && d.standardized && d.standardized.pool) return "has a pool (type not listed)";
    if (/working farm|farm operation|farming operation|operating farm|agricultural operation|active farm/i.test(desc)) return "described as a working farm";
    if (/fixer[\s-]?upper|handyman special/i.test(desc)) return "described as a fixer upper";
    return "";
  }
  function homeCheck(mls, num) {
    var k = mls + "/" + num, hit = hcache[k];
    if (hit && hit.t > Date.now() - 864e5) return Promise.resolve(hit.v);
    var S = window.SIDX || {};
    if (!S.website_uuid) return Promise.resolve(null);
    var url = "https://search.showcaseidx.com/api/listing_details/" + mls + "/" + num + "/undefined?website_uuid=" + encodeURIComponent(S.website_uuid) + "&lead_token=" + encodeURIComponent(S.lead_token || "");
    function get() { return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
    return get().catch(function () { return new Promise(function (ok) { setTimeout(ok, 1500); }).then(get); })
      .then(function (d) { var v = homeWhy(d); hcache[k] = { v: v, t: Date.now() }; try { sessionStorage.setItem(HKEY, JSON.stringify(hcache)); } catch (e) {} return v; })
      .catch(function () { return null; });
  }
  function mlsOf(href) { var m = /\/listing\/([^/]+)\/([^/?#]+)/.exec(href || ""); return m ? [m[1], m[2]] : null; }

  // "/properties/listing/MLSNow/123/Garfield-Heights/5000-Warner-Road" -> address + city
  function fromHref(href) {
    var m = /\/listing\/[^/]+\/[^/]+\/([^/]+)\/([^/?#]+)/.exec(href || "");
    if (!m) return null;
    var city = decodeURIComponent(m[1]).replace(/-/g, " "), street = decodeURIComponent(m[2]).replace(/-/g, " ");
    return { address: street + ", " + city + ", OH", city: city, street: street };
  }

  // Check a few at a time so pages stay fast.
  var queue = [], running = 0;
  function enqueue(job) { queue.push(job); pump(); }
  function pump() {
    while (running < (agent ? 6 : 3) && queue.length) {
      var job = queue.shift(); running++;
      (function (job) {
        check(job.address, job.city).then(function (v) {
          if (job.card) job.card.setAttribute("data-usda", v === true ? "yes" : v === false ? "no" : "unsure");
          if (v !== true) return;
          if (!agent || !job.mls) { job.done(); return; }
          return homeCheck(job.mls[0], job.mls[1]).then(function (why) {
            job.card.setAttribute("data-home-why", why === null ? "we couldn't load its details" : why);
            job.card.setAttribute("data-home", why === "" ? "ok" : "fail");
            if (why === "") job.done();
          });
        }).then(function () { running--; bar(); pump(); });
      })(job);
    }
  }

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); cardJob(e.target); } });
  }, { rootMargin: "300px" }) : null;

  function cardJob(card) {
    var a = card.querySelector('a[href*="/listing/"]'), info = a && fromHref(a.getAttribute("href"));
    if (!info) { card.setAttribute("data-usda", "unsure"); bar(); return; }
    // The photo label holds the full address with state and ZIP: use them when there.
    var img = card.querySelector("img[alt]"), sz = img && /\b([A-Z]{2})\s+(\d{5})(?:-\d{4})?\s*$/.exec(img.getAttribute("alt") || "");
    if (sz) info.address = info.street + ", " + info.city + ", " + sz[1] + " " + sz[2];
    enqueue({ address: info.address, city: info.city, card: card, mls: mlsOf(a.getAttribute("href")), done: function () {
      var box = card.querySelector(".sidx-ribbons");
      if (!box) {
        // Most cards have no ribbon area yet: add one where Showcase puts it.
        var thumb = card.querySelector(".sidx-thumbnail");
        if (!thumb) return;
        box = document.createElement("div");
        box.className = "sidx-ribbons";
        thumb.insertBefore(box, thumb.querySelector(".sidx-thumbnail-actions"));
      }
      if (box.querySelector(".usda-ok-ribbon")) return;
      var r = document.createElement("div");
      r.className = "sidx-ribbon usda-ok-ribbon";
      r.textContent = "✓ USDA ELIGIBLE AREA";
      box.appendChild(r);
    } });
  }

  // Listing page: remember the answer for this page and (re)place the badge
  // whenever Showcase redraws the page.
  var lp = { path: "", result: null, tries: 0 };
  function placeBadge() {
    var want = (lp.result === true && (!agent || lp.why !== undefined)) || (agent && lp.result === false);
    if (lp.path !== location.pathname || !want || document.querySelector(".usda-ok-wrap")) return;
    var h = document.querySelector(".sidx-address-1");
    if (!h) return;
    var spot = h.closest("h1") || h;
    var b = document.createElement("div");
    b.className = "usda-ok-wrap";
    b.setAttribute("data-path", lp.path);
    if (lp.result === false) b.innerHTML = '<span class="usda-ok-badge" style="background:#c0392b">\u2715 Not in a USDA eligible area</span>';
    else if (agent && lp.why === "") b.innerHTML = '<span class="usda-ok-badge">\u2713 USDA eligible area and meets the home rules</span><button type="button" class="usda-ask-btn">Contact us about this home</button>';
    else if (agent && lp.why) b.innerHTML = '<span class="usda-ok-badge" style="background:#c0392b">\u2715 USDA eligible area, but it doesn\'t meet the home rules: ' + lp.why + '</span>';
    else b.innerHTML = '<span class="usda-ok-badge">\u2713 USDA Eligible Area</span><a class="usda-ok-btn" href="https://asacoxhomes.com/contact/">Ask about USDA</a><span class="usda-ok-note">Based on USDA\'s eligibility map. Buyer income limits also apply.</span>';
    spot.parentNode.insertBefore(b, spot.nextSibling);
    var ask = b.querySelector(".usda-ask-btn");
    if (ask) ask.addEventListener("click", askAboutHome);
  }
  // Opens the listing's own "Ask a question" form, so the lead includes this home.
  function askAboutHome() {
    var btns = document.querySelectorAll("button.sidx-primary"), i;
    for (i = 0; i < btns.length; i++) {
      if (/ask a question/i.test(btns[i].textContent)) { btns[i].click(); return; }
    }
    window.open("https://asacoxhomes.com/contact/", "_blank");
  }
  function listingPage() {
    var path = location.pathname;
    var old = document.querySelector(".usda-ok-wrap");
    if (old && old.getAttribute("data-path") !== path) old.remove();
    if (lp.path === path) { placeBadge(); return; }
    var a1 = document.querySelector(".sidx-address-1"), a2 = document.querySelector(".sidx-address-2");
    if (!a1 || !a2) return;
    var line1 = a1.textContent.trim(), line2 = a2.textContent.trim();
    // Wait until the full address (with state and ZIP) for THIS listing is on the page.
    if (!/\b[A-Z]{2}\b.*\d{5}/i.test(line2)) return;
    var info = fromHref(path);
    if (info && norm(line1).indexOf(norm(info.street).split(" ")[0]) !== 0) return;
    lp = { path: path, result: "pending", tries: lp.path === path ? lp.tries : 0 };
    check(line1 + ", " + line2, info ? info.city : "").then(function (v) {
      if (lp.path !== path) return;
      if (v === null && lp.tries < 2) { lp.tries++; lp.path = ""; setTimeout(scan, 4000); return; }
      lp.result = v;
      var id = mlsOf(path);
      if (agent && v === true && id) {
        homeCheck(id[0], id[1]).then(function (why) {
          if (lp.path !== path) return;
          lp.why = why === null ? "we couldn't load its details" : why;
          placeBadge();
        });
        return;
      }
      placeBadge();
    });
  }

  // Agent tool: a bar at the bottom says how many homes were checked and kept.
  function bar() {
    if (!agent) return;
    var cards = document.querySelectorAll(".sidx-search-result-grid-item, .sidx-search-result-list-item");
    var el = document.getElementById("usda-agent-bar");
    if (!cards.length) { if (el) el.remove(); return; }
    var done = 0, yes = 0, tip = " For any address, use the USDA check at the top of the tool.";
    cards.forEach(function (c) {
      var v = c.getAttribute("data-usda"), h = c.getAttribute("data-home");
      if (v === "no" || v === "unsure" || (v === "yes" && h)) done++;
      if (v === "yes" && h === "ok") yes++;
    });
    if (!el) { el = document.createElement("div"); el.id = "usda-agent-bar"; document.body.appendChild(el); }
    var busy = done < cards.length, total = cards.length, msg;
    if (busy) msg = "Checking homes: " + done + " of " + total + " on this page. " + yes + " pass so far...";
    else if (yes) msg = "\u2713 Showing " + yes + " home" + (yes === 1 ? "" : "s") + " that pass the USDA area and home rules, out of " + total + (total > 5 ? " on this page. Use the page numbers to see more." : ".");
    else if (total === 1) {
      var c0 = cards[0], v0 = c0.getAttribute("data-usda");
      msg = v0 === "no" ? "\u2715 This home is not in a USDA eligible area, so it's hidden." + tip
        : v0 === "yes" ? "\u2715 This home is in a USDA eligible area, but it's hidden because it doesn't meet the home rules (" + c0.getAttribute("data-home-why") + ")."
        : "\u2715 We couldn't check this home's address (often land with no house number), so it's hidden." + tip;
    }
    else if (total <= 5) msg = "\u2715 None of these " + total + " homes pass the USDA area and home rules, so they're hidden." + tip;
    else msg = "No homes on this page pass the USDA area and home rules. Try the next page, or search a smaller town or rural area.";
    el.className = busy ? "busy" : yes ? "" : "none";
    el.textContent = msg;
  }

  // Agent tool: turn any leftover white or light box dark (dropdowns, pop-ups, new parts).
  function darkSweep() {
    if (!agent) return;
    document.querySelectorAll(".sidx-container *, .sidx-container").forEach(function (e) {
      if (e.hasAttribute("data-usda-dark") || e.tagName === "IMG" || e.tagName === "svg" || e.tagName === "CANVAS") return;
      var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(e).backgroundColor);
      if (!m || (m[4] !== undefined && +m[4] < 0.5)) return;
      if (+m[1] > 185 && +m[2] > 185 && +m[3] > 185) {
        e.setAttribute("data-usda-dark", "1");
        e.style.setProperty("background-color", +m[1] > 245 ? "#121731" : "#1a2142", "important");
      }
    });
  }

  function scan() {
    document.querySelectorAll(".sidx-search-result-grid-item, .sidx-search-result-list-item").forEach(function (card) {
      // Re-check if Showcase reused this card for a different home.
      var a = card.querySelector('a[href*="/listing/"]'), href = a ? a.getAttribute("href") : "";
      if (card.getAttribute("data-usda-href") === href) return;
      card.setAttribute("data-usda-href", href);
      card.removeAttribute("data-usda"); card.removeAttribute("data-home"); card.removeAttribute("data-home-why");
      var old = card.querySelector(".usda-ok-ribbon"); if (old) old.remove();
      if (io && !agent) io.observe(card); else cardJob(card);
    });
    bar();
    darkSweep();
    listingPage();
  }

  var timer;
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(scan, 300); })
    .observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
