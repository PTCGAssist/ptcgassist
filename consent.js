// Cookie consent for ptcgassist.com. Nothing loads until the visitor chooses; "Accept" and "Reject" are equal.
// Accept loads Google Tag Manager (which carries the GA4 tag), GA4 directly, and the Meta Pixel: whichever IDs
// are set in site/analytics.json. Consent Mode v2 is set to granted before any Google tag runs.
(function () {
  var C = window.__PTCG_ANALYTICS || {}, KEY = "ptcg-consent";
  if (!C.gtm && !C.ga4 && !C.meta_pixel) return;
  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    if (window.gtag) gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    if (C.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { dataLayer.push(arguments); };
      var s = document.createElement("script"); s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + C.ga4; document.head.appendChild(s);
      gtag("config", C.ga4);
    }
    if (C.meta_pixel) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", C.meta_pixel); fbq("track", "PageView");
    }
  }
  // Events any page can send: track("download") / track("sign_up"). Ignored without consent.
  window.ptcgTrack = function (name, params) {
    if (!loaded) return;
    var ev = name === "download" ? "file_download" : name;
    if (C.gtm) dataLayer.push(Object.assign({ event: ev }, params || {}));   // GTM triggers: Custom Event file_download / sign_up
    if (C.ga4) gtag("event", ev, params || {});
    if (window.fbq) name === "sign_up" ? fbq("track", "CompleteRegistration") : name === "download" ? fbq("track", "Lead", { content_name: "PTCGAssist for Mac" }) : fbq("trackCustom", name, params || {});
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    if (a.getAttribute("href") === "#cookies") { e.preventDefault(); ptcgCookieSettings(); return; }
    if (/\.dmg($|\?)/.test(a.href) || a.getAttribute("href") === "/download/") ptcgTrack("download", { link_url: a.href, page: location.pathname });
  });
  function banner() {
    if (document.getElementById("ptcg-consent")) return;
    var d = document.createElement("div"); d.id = "ptcg-consent"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookies");
    d.innerHTML = '<p>Can we use cookies to count visits and measure our ads? We use Google Analytics and Meta. The app itself never does this. <a href="/privacy/#website">Details</a></p><div><button type="button" data-c="no">Reject</button><button type="button" data-c="yes">Accept</button></div>';
    d.addEventListener("click", function (e) {
      var c = e.target.getAttribute && e.target.getAttribute("data-c"); if (!c) return;
      localStorage.setItem(KEY, c); d.remove(); if (c === "yes") load();
    });
    document.body.appendChild(d);
  }
  window.ptcgCookieSettings = function () { localStorage.removeItem(KEY); banner(); };
  var choice = localStorage.getItem(KEY);
  if (choice === "yes") load(); else if (!choice) (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", banner) : banner());
})();
