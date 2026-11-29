// Loads AdSense and fills every <div class="ad" data-slot="..."> on the page.
// Until you put your real publisher ID in config.js, it shows dashed placeholders.
(function () {
  var C = window.SITE_CONFIG;
  var live = C && /^ca-pub-\d{10,}$/.test(C.ADSENSE_CLIENT);
  var boxes = document.querySelectorAll(".ad[data-slot]");

  if (!live) {
    boxes.forEach(function (b) {
      b.innerHTML = '<div class="ad-ph">Ad space: ' + b.dataset.slot + "</div>";
    });
    return;
  }

  // Auto ads: AdSense also adds its own extra placements, including the mobile
  // sticky "anchor" bar and full-screen "vignette" ads between pages.
  // Turn these on in AdSense → Ads → By site → Auto ads.
  var s = document.createElement("script");
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + C.ADSENSE_CLIENT;
  document.head.appendChild(s);

  boxes.forEach(function (b) {
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", C.ADSENSE_CLIENT);
    ins.setAttribute("data-ad-slot", C.SLOTS[b.dataset.slot] || "");
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    b.appendChild(ins);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  });
})();
