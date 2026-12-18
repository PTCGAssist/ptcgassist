// Loads each AdSense slot as the reader nears it (600 px ahead), and never one that's hidden (the side rail on
// narrow screens), so no ad is requested for space nobody sees.
(function () {
  var slots = [].slice.call(document.querySelectorAll("ins.adsbygoogle"));
  if (!slots.length) return;
  function load(el) {
    if (el.dataset.loaded || !el.offsetWidth) return;
    el.dataset.loaded = "1";
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }
  if (!("IntersectionObserver" in window)) { slots.forEach(load); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting && e.target.offsetWidth) { load(e.target); io.unobserve(e.target); } });
  }, { rootMargin: "600px 0px" });
  slots.forEach(function (s) { io.observe(s); });
})();
