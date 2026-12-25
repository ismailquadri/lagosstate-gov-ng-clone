// Oshodi-Isolo Local Government — Shared Portal Shell, Theme Sync & Local Ticket Store
(function () {
  // 1. Sync Light/Dark theme with main portal's 'lasg-theme' localStorage key
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("lasg-theme", theme); } catch {}
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  }

  const saved = (() => {
    try { return localStorage.getItem("lasg-theme"); } catch { return null; }
  })();
  const initialTheme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initialTheme);

  // Large-text accessibility toggle for elders / low-vision residents
  if (localStorage.getItem("oshodi-large-text") === "1") {
    document.documentElement.classList.add("large-text");
  }

  window.OshodiPortal = {
    renderChrome(activeKey) {
      const top = document.getElementById("portal-chrome-top");
      if (top) {
        top.innerHTML = `
          <div class="top-stripe"><span></span><span></span><span></span><span></span></div>
          <div class="emergency-bar">
            <span>Oshodi-Isolo Local Government &bull; 72 Oyetayo Street, Bolade, Oshodi</span>
            <span>Emergency: <a href="tel:767">767</a> | <a href="tel:112">112</a></span>
            <span>Helpline: <a href="tel:+23414931800">+234 1 493 1800</a></span>
          </div>
          <header class="portal-header">
            <div class="portal-nav-inner">
              <a href="/" class="brand-link">
                <img src="/assets/oshodi-lga-logo.svg" alt="Oshodi-Isolo Local Government Crest" />
                <span class="brand-text">
                  <strong>Oshodi-Isolo</strong>
                  <small>Local Government</small>
                </span>
              </a>
              <nav class="nav-links" aria-label="Primary">
                <a href="/">Home</a>
                <a href="/portal/projects.html" class="${activeKey === "projects" ? "active" : ""}">Projects Map</a>
                <a href="/portal/ward-finder.html" class="${activeKey === "ward" ? "active" : ""}">Street Finder</a>
                <a href="/portal/verify.html" class="${activeKey === "verify" ? "active" : ""}">Verify Notice &amp; Fees</a>
                <a href="/portal/report.html" class="${activeKey === "report" ? "active" : ""}">Report Issue</a>
                <a href="/portal/apply.html" class="${activeKey === "apply" ? "active" : ""}">Apply Online</a>
                <a href="/portal/phc.html" class="${activeKey === "phc" ? "active" : ""}">PHCs &amp; Welfare</a>
                <a href="/portal/dashboard.html" class="${activeKey === "dashboard" ? "active" : ""}">Dashboard</a>
              </nav>
              <div class="nav-actions">
                <button id="textSizeBtn" type="button" class="icon-btn" title="Increase text size for easier reading">A+</button>
                <button id="themeToggleBtn" type="button" class="icon-btn">${initialTheme === "dark" ? "☀️ Light" : "🌙 Dark"}</button>
              </div>
            </div>
          </header>
        `;
      }

      const bottom = document.getElementById("portal-chrome-bottom");
      if (bottom) {
        bottom.innerHTML = `
          <footer class="portal-footer">
            <div class="portal-footer-inner">
              <div>&copy; 2026 Oshodi-Isolo Local Government &bull; Secretariat: 72 Oyetayo Street, Bolade, Oshodi, Lagos.</div>
              <div>
                <a href="/">Main Portal</a> &middot;
                <a href="/government/elected_officials">Executive Council</a> &middot;
                <a href="/privacy">NDPA Privacy Notice</a> &middot;
                <a href="/portal/dashboard.html">Executive Dashboard</a>
              </div>
            </div>
          </footer>
          <a class="wa-fab" href="https://wa.me/23414931800?text=Hello%20Oshodi-Isolo%20Local%20Government%20Citizen%20Desk%2C%20I%20need%20help%20with%20a%20service." target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Citizen Desk">
            <svg viewBox="0 0 32 32"><path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.8l6.58-1.73a12.74 12.74 0 0 0 6.33 1.68c7.07 0 12.8-5.73 12.8-12.8S23.08 3.2 16.01 3.2zm0 23.38c-2.06 0-4.08-.56-5.84-1.61l-.42-.25-3.9 1.02 1.04-3.8-.27-.44a10.56 10.56 0 0 1-1.63-5.62c0-5.84 4.75-10.59 10.6-10.59 5.84 0 10.59 4.75 10.59 10.59 0 5.84-4.75 10.7-10.17 10.7zm5.81-7.93c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.55-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.55.08-.84.4-.29.32-1.11 1.08-1.11 2.64 0 1.56 1.14 3.06 1.3 3.27.16.21 2.24 3.42 5.42 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37z"/></svg>
            <span>WhatsApp Desk</span>
          </a>
        `;
      }

      document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });

      document.getElementById("textSizeBtn")?.addEventListener("click", () => {
        const on = document.documentElement.classList.toggle("large-text");
        try { localStorage.setItem("oshodi-large-text", on ? "1" : "0"); } catch {}
      });
    },

    // Shared ticket & pre-application store (syncs live with Executive Dashboard!)
    getStore(key, seed) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) return JSON.parse(raw);
      } catch {}
      return seed;
    },
    saveStore(key, arr) {
      try { localStorage.setItem(key, JSON.stringify(arr)); } catch {}
    },
    makeId(prefix) {
      const n = Math.floor(1000 + Math.random() * 9000);
      return `${prefix}-2027-${n}`;
    }
  };
})();
