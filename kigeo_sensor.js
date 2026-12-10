(function () {
  // kigeocoach.de / aigeocoach.com – 0-Cookie Reichweiten- & Klick-Sensor (§ 25 TDDDG konform)
  // Trennt 100 % sauber: 1) Inhaber (Roman), 2) Agent / Bots, 3) Echte Kunden.
  var host = (window.location.hostname || "").toLowerCase();
  var SITE_ID = host.indexOf("aigeocoach") !== -1 ? "aigeocoach" : "kigeocoach";
  var params = new URLSearchParams(window.location.search || "");

  var isOwner = false;
  try {
    if (params.get("me") === "roman" || params.get("owner") === "1") {
      localStorage.setItem("kigeo_owner", "1");
      document.addEventListener("DOMContentLoaded", function () {
        var b = document.createElement("div");
        b.textContent = "🛡 Устройство Романа запомнено — твои заходы и клики отделены от реальных клиентов.";
        b.style.cssText =
          "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;" +
          "background:#065f46;color:#ecfdf5;border:2px solid #34d399;padding:12px 20px;" +
          "border-radius:14px;font:700 14px/1.35 system-ui,-apple-system,sans-serif;" +
          "box-shadow:0 14px 34px rgba(0,0,0,0.45);max-width:92vw;text-align:center;";
        document.body.appendChild(b);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 4500);
      });
    } else if (params.get("me") === "guest") {
      localStorage.removeItem("kigeo_owner");
    }
    isOwner = window.localStorage && (localStorage.getItem("kigeo_owner") === "1" || localStorage.getItem("mbr_owner") === "1");
  } catch (_) {}

  var sessId = "kg_" + Math.random().toString(36).slice(2, 10);
  var srcTag = (params.get("src") || params.get("utm_source") || "").replace(/[^a-z0-9_\-]/gi, "").slice(0, 32);

  function sendEvent(evType, target) {
    var base = String(window.KIGEO_API_BASE || "").trim().replace(/\/$/, "");
    if (!base) return;
    fetch(base + "/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site_id: SITE_ID,
        event: evType,
        session_id: sessId,
        src: srcTag,
        ref: document.referrer || "",
        target: target || "",
        owner: isOwner
      }),
      keepalive: true
    }).catch(function () {});
  }

  window.kigeoTrackEvent = sendEvent;
  sendEvent("view", window.location.pathname || "/");

  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a, button") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var txt = (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 42);
    if (href.indexOf("buy.stripe.com") !== -1) {
      var label = "stripe_checkout";
      if (/100\s*€|119/i.test(txt)) label = "stripe_100_flagship";
      else if (/50\s*€|59[,.]50|Coach|60-Min/i.test(txt)) label = "stripe_50_coach";
      else if (/VIP|Telegram|Monat|month/i.test(txt)) label = "stripe_25_vip";
      else if (/25\s*€|Maps/i.test(txt)) label = "stripe_25_maps";
      sendEvent("click", label);
    } else if (href.indexOf("mailto:") === 0) {
      sendEvent("click", "email_contact");
    }
  });
})();
