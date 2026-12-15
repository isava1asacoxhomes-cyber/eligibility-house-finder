/* USDA Eligible badge for Showcase IDX listings (asacoxhomes.com).
   Loaded with one line in Elementor > Custom Code (</body> - End, Entire site):
   <script src="https://isava1asacoxhomes-cyber.github.io/eligibility-house-finder/usda-badge.js" defer></script>
   Shows a green "USDA ELIGIBLE AREA" ribbon on search cards and a badge on listing pages
   when the address is in a USDA eligible area. Shows nothing otherwise. */
(function () {
  if (window.__usdaBadge) return; window.__usdaBadge = true;
  // Badge styles
  var st = document.createElement("style");
  st.textContent = ".usda-ok-ribbon{background:#1f9d55!important;color:#fff!important}\n.usda-ok-badge{display:inline-flex;align-items:center;gap:8px;margin:10px 0 4px;padding:8px 14px;border-radius:999px;background:#1f9d55;color:#fff;font:600 14px/1.2 system-ui,sans-serif;letter-spacing:.02em}\n.usda-ok-note{display:block;margin:2px 0 8px;color:#666;font:12px/1.4 system-ui,sans-serif}";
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
    while (running < 3 && queue.length) {
      var job = queue.shift(); running++;
      check(job.address, job.city).then(function (v) { if (v === true) job.done(); }).then(function () { running--; pump(); });
    }
  }

  var seen = typeof WeakSet === "function" ? new WeakSet() : null;
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); cardJob(e.target); } });
  }, { rootMargin: "300px" }) : null;

  function cardJob(card) {
    var a = card.querySelector('a[href*="/listing/"]'), info = a && fromHref(a.getAttribute("href"));
    if (!info) return;
    enqueue({ address: info.address, city: info.city, done: function () {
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

  var listingPath = "";
  function listingPage() {
    var path = location.pathname;
    // Remove a badge left over from a different listing.
    var old = document.querySelector(".usda-ok-wrap");
    if (old && old.getAttribute("data-path") !== path) old.remove();
    var a1 = document.querySelector(".sidx-address-1"), a2 = document.querySelector(".sidx-address-2");
    if (!a1 || !a2 || listingPath === path) return;
    var info = fromHref(path);
    // Wait until the page shows the address that matches the web address.
    if (info && norm(a1.textContent).indexOf(norm(info.street).split(" ")[0]) !== 0) return;
    listingPath = path;
    var address = a1.textContent.trim() + ", " + a2.textContent.trim();
    enqueue({ address: address, city: info ? info.city : "", done: function () {
      if (location.pathname !== path || document.querySelector(".usda-ok-wrap")) return;
      var h = document.querySelector(".sidx-address-1");
      if (!h) return;
      var spot = h.closest("h1") || h;
      var b = document.createElement("div");
      b.className = "usda-ok-wrap";
      b.setAttribute("data-path", path);
      b.innerHTML = '<span class="usda-ok-badge">✓ USDA Eligible Area</span><span class="usda-ok-note">Based on USDA\'s eligibility map. Buyer income limits also apply.</span>';
      spot.parentNode.insertBefore(b, spot.nextSibling);
    } });
  }

  function scan() {
    document.querySelectorAll(".sidx-search-result-grid-item, .sidx-search-result-list-item").forEach(function (card) {
      if (seen) { if (seen.has(card)) return; seen.add(card); } else { if (card.dataset.usdaSeen) return; card.dataset.usdaSeen = "1"; }
      if (io) io.observe(card); else cardJob(card);
    });
    listingPage();
  }

  var timer;
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(scan, 300); })
    .observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
