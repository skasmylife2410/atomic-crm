/* Sexy Nails spa page: scroll motion, ritual folder, open-now status, cookie choice.
   No third-party scripts. Nothing optional loads before the visitor allows it. */
(function () {
  "use strict";

  var PHONE = "+17738842998";
  var MAP_SRC = "https://maps.google.com/maps?q=Sexy%20Nails%20Salon%2C%205903%20S%20Archer%20Ave%2C%20Chicago%2C%20IL%2060638&z=16&output=embed";
  // Opening hours by weekday, Sunday first: [open hour, close hour]. CONFIRM WITH OWNER.
  var HOURS = [[10, 16], [10, 19], [10, 19], [10, 19], [10, 19], [10, 19], [9, 18]];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* ---------- 1. Scroll motion ----------
     Every value comes from where the element sits on screen, never from scroll speed,
     so a slow drag and a fast flick land on exactly the same frame. All five elements are
     measured every frame (cheap), so nothing is left stale after a quick fling. */
  var vessels = [].slice.call(document.querySelectorAll("[data-mirror-vessel]")).map(function (el, i) {
    var key = el.getAttribute("data-mirror-vessel");
    return {
      el: el,
      echo: document.querySelector('[data-mirror-echo="' + key + '"]'),
      img: el.querySelector("[data-mirror-img]"),
      dir: i % 2 === 0 ? -1 : 1
    };
  });

  var folderEl = document.getElementById("rituals-folder");
  var cards = [].slice.call(document.querySelectorAll(".folder-card"));
  var baseRotations = [-2, 1, -1, 1];
  var activeIndex = 3;

  function progressOf(rect, vh) {
    return clamp((rect.top + rect.height / 2 - vh / 2) / vh, -1, 1);
  }

  // Text, rules and the hours fade and rise in as they reach the screen. Their resting position is
  // measured once (without our own transform), so the result never depends on scroll speed.
  var reveals = [].slice.call(document.querySelectorAll("[data-reveal]")).map(function (el) { return { el: el, top: 0 }; });
  var rules = [].slice.call(document.querySelectorAll("[data-rule]")).map(function (el) {
    el.style.transformOrigin = el.getAttribute("data-rule") === "r" ? "100% 50%" : "0 50%";
    return { el: el, top: 0 };
  });
  var heroTitle = document.getElementById("hero-title");
  var progressBar = document.getElementById("scroll-progress");
  var cardTops = cards.map(function (c) { return c.offsetTop; });

  function measure() {
    reveals.concat(rules).forEach(function (r) {
      var keep = r.el.style.transform;
      r.el.style.transform = "none";
      r.top = r.el.getBoundingClientRect().top + window.scrollY;
      r.el.style.transform = keep;
    });
    cardTops = cards.map(function (c) { return c.offsetTop; });
  }

  function paint() {
    queued = false;
    if (reduceMotion.matches) return;
    var vh = window.innerHeight || 800;
    var y = window.scrollY;
    var k = window.innerWidth < 768 ? 0.6 : 1; // calmer on phones

    // Read every position first, then write, so the browser lays out once per frame.
    var vRects = vessels.map(function (v) { return v.el.parentElement.getBoundingClientRect(); });
    var fRect = folderEl ? folderEl.getBoundingClientRect() : null;

    vessels.forEach(function (v, i) {
      var rect = vRects[i];
      var p = progressOf(rect, vh);
      var focus = 1 - Math.abs(p);
      var enter = clamp((vh - rect.top) / (vh * 0.7), 0, 1);   // 0 below the screen, 1 once well in view
      var ease = 1 - Math.pow(1 - enter, 3);
      var scale = (0.84 + 0.16 * ease) * (0.98 + focus * 0.04);
      v.el.style.transform = "translate3d(0," + (p * 30 * k * v.dir + (1 - ease) * 60 * k).toFixed(1) + "px,0) rotate(" + (p * -2 * k * v.dir).toFixed(2) + "deg) scale(" + scale.toFixed(4) + ")";
      v.el.style.opacity = (0.25 + 0.75 * ease).toFixed(3);
      if (v.echo) {
        v.echo.style.transform = "translate3d(0," + (p * -24 * k * v.dir).toFixed(1) + "px,0) rotate(" + (p * 2.4 * k * v.dir).toFixed(2) + "deg) scale(" + (scale + 0.03).toFixed(4) + ")";
        v.echo.style.opacity = ease.toFixed(3);
      }
      if (v.img) {
        v.img.style.transform = "translate3d(" + (p * 10 * k * v.dir).toFixed(1) + "px," + (p * -44 * k).toFixed(1) + "px,0) rotate(" + (p * 2 * k * v.dir).toFixed(2) + "deg) scale(" + (1.22 + (1 - ease) * 0.22 + focus * 0.06).toFixed(4) + ")";
      }
    });

    // Ritual cards start stacked together and fan out into the folder as it comes up.
    if (fRect) {
      var fp = progressOf(fRect, vh);
      var spread = clamp((vh - fRect.top) / (vh * 0.8), 0, 1);
      spread = 1 - Math.pow(1 - spread, 3);
      cards.forEach(function (card, i) {
        var gather = -cardTops[i] * (1 - spread);
        card.style.translate = "0 " + (gather + fp * 16 * k * (4 - i) * 0.55).toFixed(1) + "px";
      });
    }

    reveals.forEach(function (r) {
      var t = clamp((y + vh - r.top) / (vh * 0.28), 0, 1);
      t = 1 - Math.pow(1 - t, 3);
      r.el.style.opacity = t.toFixed(3);
      r.el.style.transform = t >= 1 ? "" : "translate3d(0," + ((1 - t) * 32).toFixed(1) + "px,0)";
    });
    rules.forEach(function (r) {
      var t = clamp((y + vh - r.top) / (vh * 0.45), 0, 1);
      r.el.style.transform = "scaleX(" + t.toFixed(3) + ")";
    });

    // Hero title drifts down and softens as the page moves on.
    if (heroTitle) {
      var h = clamp(y / (vh * 0.9), 0, 1);
      heroTitle.style.transform = "translate3d(0," + (y * 0.18 * (1 - h * 0.3)).toFixed(1) + "px,0) scale(" + (1 - h * 0.06).toFixed(4) + ")";
      heroTitle.style.opacity = (1 - h * 0.85).toFixed(3);
    }
    if (progressBar) {
      var max = document.documentElement.scrollHeight - vh;
      progressBar.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ")";
    }
  }

  var queued = false;
  function onScroll() {
    if (!queued) { queued = true; window.requestAnimationFrame(paint); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); onScroll(); }, { passive: true });
  window.addEventListener("load", function () { measure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); onScroll(); });
  reduceMotion.addEventListener && reduceMotion.addEventListener("change", function () {
    if (reduceMotion.matches) {
      vessels.forEach(function (v) { [v.el, v.echo, v.img].forEach(function (n) { if (n) { n.style.transform = ""; n.style.opacity = ""; } }); });
      cards.forEach(function (c) { c.style.translate = ""; });
      reveals.concat(rules).forEach(function (r) { r.el.style.transform = ""; r.el.style.opacity = ""; });
      [heroTitle, progressBar].forEach(function (n) { if (n) { n.style.transform = ""; n.style.opacity = ""; } });
    }
    onScroll();
  });

  // The photos come from Google's image servers. If one can't load, hide the broken-image icon
  // and leave the tinted frame showing instead.
  [].forEach.call(document.querySelectorAll("img"), function (img) {
    function hide() { img.style.visibility = "hidden"; }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) hide();
    else img.addEventListener("error", hide);
  });

  /* ---------- 2. Ritual folder ---------- */
  var activeDesc = document.getElementById("active-ritual-desc");
  var folderTextLink = document.getElementById("ritual-text-link");
  var sanctuaryTextLink = document.getElementById("sanctuary-text-link");
  var sanctuaryTextLabel = document.getElementById("sanctuary-text-label");

  function smsHref(name) {
    // "?&body=" works on both iPhone and Android messaging apps.
    return "sms:" + PHONE + "?&body=" + encodeURIComponent("Hi, I'd like to book the " + name + ".");
  }

  function layoutCards() {
    cards.forEach(function (card, i) {
      var on = i === activeIndex;
      card.style.zIndex = on ? "45" : String((i + 1) * 10);
      card.style.transform = on ? "translate3d(0,-18px,0) rotate(0deg) scale(1.02)" : "rotate(" + baseRotations[i] + "deg)";
      card.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function selectCard(i) {
    activeIndex = i;
    layoutCards();
    var card = cards[i];
    if (!card) return;
    var name = card.getAttribute("data-ritual-name") || "";
    var desc = card.getAttribute("data-ritual-desc") || "";
    if (activeDesc) activeDesc.textContent = name + " · " + desc;
    if (folderTextLink) folderTextLink.href = smsHref(name);
    if (sanctuaryTextLink) sanctuaryTextLink.href = smsHref(name);
    if (sanctuaryTextLabel) sanctuaryTextLabel.textContent = "Text to book: " + name;
  }

  cards.forEach(function (card, i) { card.addEventListener("click", function () { selectCard(i); }); });
  var cycleBtn = document.getElementById("folder-cycle-btn");
  if (cycleBtn) cycleBtn.addEventListener("click", function () { selectCard((activeIndex + 1) % cards.length); });
  if (cards.length) selectCard(activeIndex);

  /* ---------- 3. Open now (salon time, Chicago) ---------- */
  function fmt(h) { return (h % 12 || 12) + " " + (h < 12 ? "AM" : "PM"); }
  function chicagoNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (x) { o[x.type] = x.value; });
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), hour: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
  }
  function renderOpen() {
    var status = document.getElementById("open-status");
    var dot = document.getElementById("open-dot");
    if (!status) return;
    var now = chicagoNow();
    var today = HOURS[now.day];
    var open = now.hour >= today[0] && now.hour < today[1];
    status.textContent = open ? "Open now · until " + fmt(today[1])
      : now.hour < today[0] ? "Closed · opens " + fmt(today[0])
      : "Closed · opens tomorrow " + fmt(HOURS[(now.day + 1) % 7][0]);
    if (dot) dot.className = "inline-block w-2 h-2 rounded-full " + (open ? "bg-light-tertiary" : "bg-light-outline");
    var row = document.querySelector('#hours tr[data-day="' + now.day + '"]');
    if (row) row.classList.add("text-light-primary", "font-semibold");
  }
  renderOpen();

  /* ---------- 4. Cookie choice ----------
     One first-party cookie, "sn_consent", holds "all" or "essential" for 180 days.
     A browser's Global Privacy Control signal counts as "essential" with no banner. */
  var bar = document.getElementById("cookie-bar");
  var mapBox = document.getElementById("map");
  var mapPlaceholder = mapBox ? mapBox.innerHTML : "";

  function readConsent() {
    var m = document.cookie.match(/(?:^|;\s*)sn_consent=(all|essential)/);
    return m ? m[1] : null;
  }
  function writeConsent(v) {
    document.cookie = "sn_consent=" + v + "; Max-Age=15552000; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
  }
  var mapClosedClass = mapBox ? mapBox.className : "";
  var mapOpenClass = "mt-4 w-full aspect-[4/3] md:aspect-[16/9] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low";
  function loadMap() {
    if (!mapBox || mapBox.querySelector("iframe")) return;
    var f = document.createElement("iframe");
    f.src = MAP_SRC;
    f.title = "Map to Sexy Nails, 5903 S Archer Ave";
    f.loading = "lazy";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.className = "w-full h-full border-0";
    mapBox.className = mapOpenClass;
    mapBox.innerHTML = "";
    mapBox.appendChild(f);
  }
  function unloadMap() {
    if (!mapBox || !mapBox.querySelector("iframe")) return;
    mapBox.className = mapClosedClass;
    mapBox.innerHTML = mapPlaceholder;
    bindMapButton();
  }
  function bindMapButton() {
    var b = document.getElementById("map-load");
    if (b) b.addEventListener("click", loadMap); // one-time view; the saved choice is not changed
  }
  function apply(v) { if (v === "all") loadMap(); else unloadMap(); }
  function showBar() { if (bar) { bar.hidden = false; var first = bar.querySelector("button"); if (first) first.focus({ preventScroll: true }); } }

  bindMapButton();
  [].forEach.call(document.querySelectorAll("[data-consent]"), function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-consent");
      writeConsent(v);
      apply(v);
      bar.hidden = true;
    });
  });
  [].forEach.call(document.querySelectorAll("[data-cookie-settings]"), function (btn) {
    btn.addEventListener("click", showBar);
  });

  var saved = readConsent();
  if (saved) apply(saved);
  else if (navigator.globalPrivacyControl) writeConsent("essential");
  var needsCookieChoice = !saved && !navigator.globalPrivacyControl;

  /* ---------- 5. Text club welcome ----------
     Shown once per visit (remembered only in this tab's session storage), before the page.
     The cookie box waits until it is closed, so the two never stack. */
  var offer = document.getElementById("offer");
  var seen = false;
  try { seen = sessionStorage.getItem("sn_offer_seen") === "1"; } catch (e) {}

  function afterOffer() {
    document.documentElement.style.overflow = "";
    try { sessionStorage.setItem("sn_offer_seen", "1"); } catch (e) {}
    if (needsCookieChoice && bar) { bar.hidden = false; needsCookieChoice = false; }
  }
  if (offer && typeof offer.showModal === "function" && !seen) {
    [].forEach.call(offer.querySelectorAll("[data-offer-close]"), function (b) {
      b.addEventListener("click", function () { offer.close(); });
    });
    var join = offer.querySelector("[data-offer-join]");
    if (join) join.addEventListener("click", function () { setTimeout(function () { offer.close(); }, 0); });
    offer.addEventListener("click", function (e) { if (e.target === offer) offer.close(); }); // tap outside the card
    offer.addEventListener("close", afterOffer);
    document.documentElement.style.overflow = "hidden";
    offer.showModal();
  } else if (needsCookieChoice && bar) {
    bar.hidden = false;
    needsCookieChoice = false;
  }

  measure();
  paint();
})();
