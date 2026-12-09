(function () {
  function item(id, href, label) {
    const page = document.body.dataset.page || "";
    const active = page === id;
    return `<a href="${href}" class="${active ? "active" : ""}"${active ? ' aria-current="page"' : ""}>${label}</a>`;
  }

  function tr(key, fallback) {
    return window.HayellaLang ? HayellaLang.t(key) : fallback;
  }

  function headerHTML() {
    return `
      <a class="skip" href="#content">${tr("skip", "تخطي إلى المحتوى")}</a>
      <div class="bar">
        <a class="logo" href="index.html">
          <img src="assets/photos/LOGO.jpg" width="74" height="74" alt="${tr("brandAlt", "Hayella")}">
        </a>
        <nav class="nav-links" id="site-nav" aria-label="${window.HayellaLang && HayellaLang.get() === "en" ? "Navigation" : "التنقل"}">
          ${item("home", "index.html", tr("navHome", "الرئيسية"))}
          ${item("shop", "shop.html", tr("navShop", "المتجر"))}
          ${item("new", "shop.html?collection=new", tr("navNew", "وصل حديثاً"))}
          ${item("vintage", "shop.html?collection=vintage", tr("navVintage", "فينتج"))}
          ${item("preloved", "shop.html?collection=preloved", tr("navPreloved", "بريلوفد"))}
          ${item("about", "about.html", tr("navAbout", "الحكاية"))}
          <a class="btn btn-small nav-sell" href="sell.html">${tr("navSell", "بيع قطعة")}</a>
        </nav>
        <div class="bar-actions">
          <a class="admin-link" href="admin.html">${tr("navAdmin", "الإدارة")}</a>
          <button class="lang-btn" type="button" data-lang-toggle>EN</button>
          <a class="btn btn-small sell-cta" href="sell.html">${tr("navSell", "بيع قطعة")}</a>
          <a class="cart-link" href="cart.html">${tr("navCart", "السلة")} <span id="cart-count">0</span></a>
          ${(document.body.dataset.page || "") === "admin" ? `<div class="notify">
            <button class="notify-btn" type="button" id="notify-btn" aria-expanded="false" aria-label="${window.HayellaLang && HayellaLang.get() === "en" ? "Notifications" : "الإشعارات"}">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M10 20a2 2 0 0 0 4 0"/></svg>
              <span id="notify-count" class="notify-count" hidden>0</span>
            </button>
            <div id="notify-panel" class="notify-panel" hidden></div>
          </div>` : ""}
          <button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="site-nav">${tr("menu", "القائمة")}</button>
        </div>
      </div>`;
  }

  function socialIcon(href, label, svg) {
    if (!href) return "";
    return `<li><a href="${href}" target="_blank" rel="noopener" aria-label="${label}">${svg}</a></li>`;
  }

  function footerHTML() {
    const year = new Date().getFullYear();
    const cfg = window.REWEAR_CONFIG || {};
    const handle = String(cfg.instagram || "").replace(/^@/, "");
    const facebookUrl = String(cfg.facebook || "");
    const tiktok = String(cfg.tiktok || "").replace(/^@/, "");
    const icons = [
      window.Rewear.hasWhatsapp()
        ? socialIcon(window.Rewear.waLink("Hello Hayella"), tr("wa", "واتساب"), '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.1 3.8a8.1 8.1 0 0 0-7 12.1L4 20.2l4.4-1.2a8.1 8.1 0 1 0 3.7-15.2zm4.7 11.4c-.2.6-1.2 1.1-1.6 1.1-.5.1-1 .2-3.1-.7-2.6-1.1-4.2-3.6-4.3-3.8-.1-.2-1-1.3-1-2.5s.6-1.8.9-2 .5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.6.8 2 .8 2.2.1.2 0 .3-.1.5l-.4.5c-.1.1-.2.3-.1.5.1.4.8 1.4 1.8 2.2 1.2 1 2.2 1.4 2.5 1.5.2.1.4 0 .5-.1l.7-.8c.2-.2.3-.2.5-.1l1.8.9c.3.1.4.2.5.3 0 .3-.1.9-.3 1.2z"/></svg>')
        : "",
      handle
        ? socialIcon(`https://instagram.com/${encodeURIComponent(handle)}`, tr("ig", "إنستغرام"), '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/></svg>')
        : "",
      facebookUrl.startsWith("https://")
        ? socialIcon(facebookUrl, tr("fb", "فيسبوك"), '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 20v-6.1h2l.3-2.4H14V9.9c0-.7.2-1.2 1.2-1.2H16.5V6.5c-.2 0-1 0-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H9v2.4h2.4V20H14z"/></svg>')
        : "",
      tiktok
        ? socialIcon(`https://www.tiktok.com/@${encodeURIComponent(tiktok)}`, tr("tt", "تيك توك"), '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.5 3.5c.4 2.4 1.8 4 4 4.3v2.4a6.6 6.6 0 0 1-4-1.3v6.4a5.6 5.6 0 1 1-5.6-5.6c.4 0 .7 0 1 .1v2.6a3 3 0 1 0 2.1 2.9V3.5h2.5z"/></svg>')
        : ""
    ].join("");
    const socials = icons
      ? `<p class="social-label">${tr("footerFind", "تلاقونا")}</p><ul class="socials">${icons}</ul>`
      : "";
    return `
      <footer class="footer">
        <div class="wide footer-grid">
          <div>
            <a class="logo footer-logo" href="index.html"><img src="assets/photos/LOGO.jpg" width="120" height="120" alt="${tr("brandAlt", "Hayella")}"></a>
            <p>${tr("footerBlurb", "علامة أزياء مستعملة. بنختار القطعة، بنكتب حالتها، وبنبيعها بهدوء.")}</p>
            ${socials}
          </div>
          <div>
            <h2>${tr("footerShop", "المتجر")}</h2>
            <ul>
              <li><a href="index.html">${tr("navHome", "الرئيسية")}</a></li>
              <li><a href="shop.html">${tr("footerAll", "كل القطع")}</a></li>
              <li><a href="shop.html?collection=new">${tr("navNew", "وصل حديثاً")}</a></li>
              <li><a href="shop.html?collection=vintage">${tr("navVintage", "فينتج")}</a></li>
              <li><a href="shop.html?collection=preloved">${tr("navPreloved", "بريلوفد")}</a></li>
            </ul>
          </div>
          <div>
            <h2>${tr("footerBrand", "هايلا")}</h2>
            <ul>
              <li><a href="about.html">${tr("navAbout", "الحكاية")}</a></li>
              <li><a href="sell.html">${tr("navSell", "بيع قطعة")}</a></li>
              <li><a href="cart.html">${tr("navCart", "السلة")}</a></li>
              <li><a href="admin.html">${tr("footerAdmin", "لوحة التحكم")}</a></li>
            </ul>
          </div>
        </div>
        <p class="wide legal">© ${year} HAYELLA</p>
      </footer>`;
  }

  function updateCount() {
    const node = document.getElementById("cart-count");
    if (!node || !window.Rewear) return;
    const count = window.Rewear.cartCount();
    node.textContent = String(count);
    const link = node.closest("a");
    if (link) link.setAttribute("aria-label", `${tr("navCart", "السلة")} ${count}`);
  }

  function remount() {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (header) delete header.dataset.ready;
    if (footer) delete footer.dataset.ready;
    mount();
    if (window.HayellaLang) HayellaLang.apply();
  }

  function mount() {
    const header = document.getElementById("site-header");
    if (header && !header.dataset.ready) {
      header.innerHTML = headerHTML();
      header.dataset.ready = "1";
      updateCount();
    }
    const footer = document.getElementById("site-footer");
    if (footer && !footer.dataset.ready) {
      footer.innerHTML = footerHTML();
      footer.dataset.ready = "1";
    }
  }

  function closeNav() {
    document.body.classList.remove("nav-open");
    const button = document.querySelector("[data-menu]");
    if (button) button.setAttribute("aria-expanded", "false");
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-menu]");
    if (button) {
      const open = document.body.classList.toggle("nav-open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    const link = event.target.closest("#site-nav a");
    if (!link) return;
    event.preventDefault();
    const href = link.getAttribute("href");
    closeNav();
    if (href) window.location.href = href;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  window.addEventListener("rewear:cart", updateCount);
  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!image || image.tagName !== "IMG" || image.dataset.fallback || !window.Rewear) return;
    image.dataset.fallback = "1";
    image.src = window.Rewear.placeholder;
  }, true);

  mount();
  document.addEventListener("DOMContentLoaded", mount);
  if (window.Rewear && Rewear.ready) Rewear.ready.then(remount);
  window.addEventListener("hayella:lang", remount);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

})();
