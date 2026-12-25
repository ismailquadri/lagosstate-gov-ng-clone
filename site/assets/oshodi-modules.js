// Oshodi-Isolo Local Government — Native SPA Civic Modules
// Renders directly inside the main React App shell (exact same Header, Footer,
// dark mode tokens, .pageTitle typography, and flat card language). Zero emojis.

const ICONS = {
  arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>',
  check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  alert: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>',
  pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>',
  phone: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
  upload: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>'
};

const SEED_TICKETS = [
  { id: "OSH-2027-1402", type: "Faulty Solar Streetlight", ward: "Shogunle", street: "Post Office Bus Stop, Agege Motor Rd", dept: "Works & Infrastructure", status: "Resolved", date: "22 Dec 2026" },
  { id: "OSH-2027-1418", type: "Blocked Drainage / Gutter", ward: "Mafoluku", street: "Old Ewu Road by Makinde", dept: "Environmental Health", status: "Team Dispatched", date: "24 Dec 2026" },
  { id: "OSH-2027-1425", type: "Uncollected Refuse Heap", ward: "Orile Oshodi", street: "Oja-Oke Market Entrance", dept: "Environmental Health", status: "Scheduled", date: "25 Dec 2026" }
];

const SEED_APPS = [
  { id: "APP-2027-3011", service: "LGA Identification Certificate", name: "Tunde Balogun", ward: "Mafoluku", date: "2026-12-28", status: "Slot Confirmed" },
  { id: "APP-2027-3019", service: "Oshodi Tech Hub (Cohort 1)", name: "Chidinma Okafor", ward: "Okota", date: "2026-12-29", status: "Shortlisted" },
  { id: "APP-2027-3024", service: "Marriage Registry Booking", name: "Segun & Funke Adebayo", ward: "Oshodi / Bolade", date: "2027-01-09", status: "Notice Active" }
];

function getStore(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seed.map(x => ({ ...x }));
}

function saveStore(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

function makeId(prefix) {
  return `${prefix}-2027-${Math.floor(1000 + Math.random() * 9000)}`;
}

function isValidPhone(v) {
  const s = String(v || "").trim();
  if (!s || /[a-zA-Z]/.test(s)) return false;
  const digits = s.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 14;
}

function preselectWard(sel) {
  const w = new URLSearchParams(window.location.search).get("ward");
  if (!w || !sel) return;
  const clean = w.trim();
  const match = Array.from(sel.options).find(o => o.value.toLowerCase().includes(clean.toLowerCase()) || clean.toLowerCase().includes(o.value.toLowerCase()));
  if (match) {
    sel.value = match.value;
  } else {
    const opt = document.createElement("option");
    opt.value = clean;
    opt.textContent = clean;
    sel.insertBefore(opt, sel.firstChild);
    sel.value = clean;
  }
}


function shell(title, subtitle, bodyHtml, banner = null) {
  const b = banner || {};
  const metaHtml = (b.meta && b.meta.length)
    ? `<div class="osh-banner-meta">${b.meta.map(m => `<div><span>${m.label}</span><strong>${m.value}</strong></div>`).join("")}</div>`
    : "";
  const headerHtml = b.img ? `
    <section class="osh-banner" id="oshBanner" style="background-image:url('${b.img}')">
      <div class="osh-banner-scrim">
        <nav class="osh-crumb" aria-label="Breadcrumb">
          <a href="/">Home</a><span>/</span><span id="oshBannerCrumb">${b.crumb || "Citizen Services"}</span>
        </nav>
        <h1 id="oshBannerTitle">${title}</h1>
        <p id="oshBannerSub">${subtitle}</p>
        <div id="oshBannerMeta">${metaHtml}</div>
      </div>
    </section>
  ` : `
    <div class="osh-header">
      <h1 class="pageTitle">${title}</h1>
      <p class="pageTitleSubs">${subtitle}</p>
    </div>
  `;
  return `
    <div class="osh-page">
      <div class="osh-wrap">
        <div class="osh-demo-bar" role="status">
          <strong>Concept Demonstration</strong>
          <span>Interactive prototype using sample data for council evaluation. Do not submit real personal IDs, NINs, or private records until production database &amp; authentication are enabled.</span>
        </div>
        ${headerHtml}
        ${bodyHtml}
      </div>
    </div>
  `;
}

// 1. PROJECTS DELIVERED (/projects)
function renderProjects(root) {
  const PROJECTS = [
    { id: "PRJ-01", title: "Omilade Street Road & Drainage Reconstruction", ward: "Mafoluku", category: "Roads & Drainage", status: "Completed", progress: 100, year: "2025", img: "/media/68c355546ec460d7.jpg", desc: "Interlocking stone paving with dual-side reinforced concrete drainages resolving perennial flooding for Mafoluku residents." },
    { id: "PRJ-02", title: "St. Paul Primary School Classroom Block Upgrade", ward: "Mafoluku", category: "Education", status: "Completed", progress: 100, year: "2025", img: "/media/78b834d3dcfcff51.jpg", desc: "Rehabilitated 12-classroom block, new pupil furniture, perimeter fencing, and integration with free council school rides." },
    { id: "PRJ-03", title: "Bolade Flagship Primary Health Centre Upgrade", ward: "Oshodi / Bolade", category: "Primary Health", status: "Completed", progress: 100, year: "2026", img: "/media/35a0e6e6cb59af58.jpg", desc: "24-hour maternal and child care wing, solar power backup, cold-chain immunization storage, and stocked dispensary." },
    { id: "PRJ-04", title: "Adeyemi Street & Oja-Oke Drainage Rehabilitation", ward: "Orile Oshodi", category: "Roads & Drainage", status: "Completed", progress: 100, year: "2025", img: "/media/4965b00f0e49536a.jpg", desc: "Desilted and rebuilt collapsed market drainage channels from Furniture Bus Stop to Oja-Oke." },
    { id: "PRJ-05", title: "Solar Streetlight Installation — Shogunle Corridor", ward: "Shogunle", category: "Solar Streetlights", status: "Completed", progress: 100, year: "2026", img: "/media/cd106b1ca26f2b84.jpg", desc: "120 standalone solar streetlights installed across Shogunle residential streets and bus stops." },
    { id: "PRJ-06", title: "2027 Budget Inner-Road Asphalt & Culvert Lot 1", ward: "Oshodi / Bolade", category: "Roads & Drainage", status: "Ongoing", progress: 68, year: "2026–2027", img: "/media/68c355546ec460d7.jpg", desc: "Active asphalt resurfacing and box-culvert works linking Oyetayo Street, Bolade Market, and Oshodi Interchange." },
    { id: "PRJ-07", title: "Ewutuntun Solar-Powered Community Borehole", ward: "Ewutuntun", category: "Water & Community", status: "Completed", progress: 100, year: "2025", img: "/media/e43c345be57a6fd6.jpg", desc: "Clean solar-pumped water station with 15,000L overhead storage serving four neighbourhood CDAs." },
    { id: "PRJ-08", title: "Oshodi-Isolo Youth Tech Hub & Skills Centre", ward: "Oshodi / Bolade", category: "Education", status: "Ongoing", progress: 82, year: "2026–2027", img: "/assets/banner-techhub.jpg?v=2", desc: "Co-working and training hub for free Software Dev, AI, UX, and Cybersecurity cohorts." },
    { id: "PRJ-09", title: "Isolo / Okota Feeder Road & Lighting Upgrade", ward: "Isolo / Okota", category: "Solar Streetlights", status: "Ongoing", progress: 55, year: "2026–2027", img: "/media/cd106b1ca26f2b84.jpg", desc: "Corridor lighting and surface remediation along commercial feeder streets." }
  ];

  root.innerHTML = shell(
    "Oshodi-Isolo Projects Delivered",
    "Track completed and ongoing roads, solar streetlights, Primary Health Centres, and public school upgrades ward-by-ward across Oshodi-Isolo Local Government.",
    `
      <div class="osh-metrics">
        <div class="osh-metric"><span>Projects Tracked</span><strong>9</strong></div>
        <div class="osh-metric"><span>Completed</span><strong>6</strong></div>
        <div class="osh-metric"><span>Ongoing (2026/27)</span><strong>3</strong></div>
        <div class="osh-metric"><span>Solar Streetlights</span><strong>420+</strong></div>
      </div>

      <div class="osh-toolbar">
        <select id="pWard" class="osh-input">
          <option value="all">All Wards</option>
          <option>Oshodi / Bolade</option><option>Mafoluku</option><option>Shogunle</option>
          <option>Orile Oshodi</option><option>Ewutuntun</option><option>Isolo / Okota</option>
        </select>
        <select id="pCat" class="osh-input">
          <option value="all">All Categories</option>
          <option>Roads & Drainage</option><option>Education</option><option>Primary Health</option>
          <option>Solar Streetlights</option><option>Water & Community</option>
        </select>
        <select id="pStatus" class="osh-input">
          <option value="all">All Statuses</option>
          <option>Completed</option><option>Ongoing</option>
        </select>
        <a href="/report" class="osh-btn osh-btn-primary" style="margin-left:auto;">Report a Street Issue ${ICONS.arrow}</a>
      </div>

      <div class="osh-grid-3" id="pGrid"></div>
    `,
    { img: "/media/68c355546ec460d7.jpg", crumb: "Projects & Infrastructure", meta: [{ label: "Jurisdiction", value: "All 11 Wards" }, { label: "Budget Cycle", value: "2025 – 2027" }, { label: "Transparency", value: "Before & After Logs" }] }
  );

  function draw() {
    const w = root.querySelector("#pWard").value;
    const c = root.querySelector("#pCat").value;
    const s = root.querySelector("#pStatus").value;
    const rows = PROJECTS.filter(p => (w === "all" || p.ward === w) && (c === "all" || p.category === c) && (s === "all" || p.status === s));
    root.querySelector("#pGrid").innerHTML = rows.map(p => `
      <article class="osh-card">
        <div class="osh-media" data-state="after" data-after="${p.img}" data-before="${p.beforeImg || '/assets/oshodi-night-poster.jpg'}" data-tag="${p.status} &middot; ${p.progress}%">
          <img src="${p.img}" alt="${p.title}" loading="lazy" />
          <span class="osh-media-tag">${p.status} &middot; ${p.progress}%</span>
          <button type="button" class="osh-ba-btn">Before / After</button>
        </div>
        <div class="osh-meta-row">
          <span>${p.ward}</span>
          <span>${p.year}</span>
        </div>
        <h3>${p.title}</h3>
        <p class="osh-muted">${p.desc}</p>
        <div class="osh-bar"><div style="width:${p.progress}%"></div></div>
        <div class="osh-card-foot">
          <span class="osh-muted">${p.category}</span>
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.title + ' ' + p.ward + ' Oshodi Lagos')}" target="_blank" rel="noopener noreferrer" class="osh-link">${ICONS.pin} View on Map</a>
        </div>
      </article>
    `).join("") || `<div class="osh-card"><p class="osh-muted">No projects match the selected filters.</p></div>`;

    root.querySelectorAll(".osh-ba-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const box = btn.closest(".osh-media");
        const img = box.querySelector("img");
        const tag = box.querySelector(".osh-media-tag");
        const isBefore = box.classList.toggle("is-before");
        img.src = isBefore ? box.dataset.before : box.dataset.after;
        tag.innerHTML = isBefore ? "Illustrative Before" : box.dataset.tag;
        btn.textContent = isBefore ? "Showing Before" : "Before / After";
      });
    });
  }

  ["#pWard", "#pCat", "#pStatus"].forEach(id => root.querySelector(id).addEventListener("change", draw));
  draw();
}

// 2. OFFICIAL REVENUE VERIFICATION & AUTHORIZED PAYMENT GUIDE (/verify)
function renderVerify(root) {
  const REGISTRY = {
    "OSH-REV-2026-4812": { type: "Shop & Trade Permit (Annual)", business: "Adebayo Fabrics, Bolade Market Stall B-14", ward: "Oshodi / Bolade", amount: "₦15,000", status: "Verified Official Notice — Reconciled", validUntil: "31 Dec 2027" },
    "OSH-MKT-2026-1094": { type: "Lock-Up Shop Signage & Radio/TV Permit", business: "Chinedu Auto Spares, Orile Oshodi", ward: "Orile Oshodi", amount: "₦25,000", status: "Verified Official Notice — Active", validUntil: "31 Dec 2027" },
    "OSH-MAR-2026-0731": { type: "Statutory Marriage Registry Receipt", business: "Bolade Secretariat Marriage Registry", ward: "Oshodi / Bolade", amount: "₦21,000", status: "Verified Official Receipt", validUntil: "Permanent" }
  };

  const FEES = [
    { name: "Local Government Identification Certificate (NYSC / Admission / Job)", dept: "Administration & Registry", fee: "₦2,500", time: "Same day", href: "/lga-id", cta: "Pre-Apply" },
    { name: "Birth Registration (0–17 years)", dept: "Civil Registry / PHCs", fee: "Free", time: "Same day", href: "/phc", cta: "Find PHC" },
    { name: "Certified Birth / Death Attestation Extract", dept: "Civil Registry, Bolade", fee: "₦3,000", time: "24–48 hours", href: "/lga-id", cta: "Book Slot" },
    { name: "Statutory Marriage Notice & Solemnization", dept: "Marriage Registry, Bolade", fee: "₦21,000", time: "21-day notice", href: "/marriage-registry", cta: "Book Date" },
    { name: "Small Kiosk / Market Stall Annual Permit", dept: "Revenue & Markets Unit", fee: "₦10,000 / yr", time: "24 hours", href: "/shop-permit", cta: "Apply" },
    { name: "Standard Lock-Up Shop Trade & Radio/TV Permit", dept: "Revenue & Markets Unit", fee: "₦15,000 – ₦25,000 / yr", time: "24–48 hours", href: "/shop-permit", cta: "Apply" },
    { name: "Food Handler Medical Fitness Certificate", dept: "Environmental Health", fee: "₦5,000 / yr", time: "Same day", href: "/phc", cta: "Find PHC" },
    { name: "Oshodi-Isolo Youth Tech Hub (Software, AI, Cybersecurity)", dept: "ICT & Youth Unit", fee: "Free", time: "Cohort intake", href: "/tech-hub", cta: "Apply" }
  ];

  root.innerHTML = shell(
    "Official Revenue Verification & Fee Schedule",
    "Verify authorized Oshodi-Isolo Local Government demand notices and receipts, review approved fees, and connect directly to Lagos State's authorized revenue infrastructure.",
    `
      <div class="osh-split" style="margin-bottom:44px;">
        <div class="osh-card">
          <h2 style="margin:0 0 6px;font-size:20px;">Demand Notice &amp; Receipt Verification</h2>
          <p class="osh-muted" style="margin-bottom:16px;">Demo lookup checking 3 sample reference codes below. Live production connects to verified council &amp; Lagos State revenue records.</p>
          <form id="vForm" class="osh-inline-form">
            <input id="vInput" class="osh-input" type="text" placeholder="e.g. OSH-REV-2026-4812" required />
            <button type="submit" class="osh-btn osh-btn-primary">Verify Reference</button>
          </form>
          <div class="osh-samples">
            <span class="osh-muted">Sample references:</span>
            <button type="button" class="osh-text-btn" data-code="OSH-REV-2026-4812">OSH-REV-2026-4812</button>
            <button type="button" class="osh-text-btn" data-code="OSH-MKT-2026-1094">OSH-MKT-2026-1094</button>
            <button type="button" class="osh-text-btn" data-code="UNVERIFIED-9921">UNVERIFIED-9921</button>
          </div>
          <div id="vOut" class="osh-notice" style="display:none;"></div>
        </div>

        <div class="osh-card">
          <span class="osh-tag">Authorized State Infrastructure</span>
          <h3 style="margin-top:12px;">Lagos State Revenue Portal</h3>
          <p class="osh-muted" style="margin:6px 0 14px;">Oshodi-Isolo Local Government aligns with Lagos State's authorized collection and reconciliation infrastructure — never a competing cash system.</p>
          <ul class="osh-checklist" style="margin-bottom:16px;">
            <li>${ICONS.check} <span>Direct reconciliation with authorized government accounts</span></li>
            <li>${ICONS.check} <span>Instant electronic receipts for traders &amp; businesses</span></li>
            <li>${ICONS.check} <span>Protects legitimate council revenue &amp; residents alike</span></li>
          </ul>
          <a href="https://revenue.lagosstate.gov.ng/" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-primary" style="width:100%;">Open Lagos State Revenue Portal ${ICONS.arrow}</a>
        </div>
      </div>

      <div class="osh-section-head">
        <div>
          <h2>Approved Official Fee Schedule (2026/2027)</h2>
          <p class="osh-muted">Illustrative sample rates pending formal Oshodi-Isolo Council validation. Official payments are made strictly via designated council &amp; Lagos State revenue accounts.</p>
        </div>
        <input id="fSearch" class="osh-input" type="search" placeholder="Filter services..." style="max-width:260px;" />
      </div>

      <div class="osh-table-wrap">
        <table class="osh-table">
          <thead><tr><th>Service / Permit</th><th>Department</th><th>Official Fee</th><th>Turnaround</th><th></th></tr></thead>
          <tbody id="fBody"></tbody>
        </table>
      </div>
    `,
    { img: "/assets/tax_payments_lagosstate-CwyIHQwI.jpg", crumb: "Revenue & Official Fees", meta: [{ label: "Payment Channel", value: "Lagos State Revenue Portal" }, { label: "Verification", value: "Instant Reference Lookup" }, { label: "Revenue Desk", value: "+234 1 493 1800" }] }
  );

  function verify(code) {
    const clean = code.trim().toUpperCase();
    const out = root.querySelector("#vOut");
    const rec = REGISTRY[clean];
    out.style.display = "block";
    if (rec) {
      out.className = "osh-notice ok";
      out.innerHTML = `
        <div class="osh-notice-title">${ICONS.check} ${rec.status}</div>
        <div class="osh-kv">
          <div><span>Reference</span><strong>${clean}</strong></div>
          <div><span>Permit / Service</span><strong>${rec.type}</strong></div>
          <div><span>Issued To</span><strong>${rec.business} (${rec.ward})</strong></div>
          <div><span>Amount &amp; Validity</span><strong>${rec.amount} &middot; ${rec.validUntil}</strong></div>
        </div>`;
    } else {
      out.className = "osh-notice warn";
      out.innerHTML = `
        <div class="osh-notice-title">${ICONS.alert} Reference Not Found in Official Registry</div>
        <p class="osh-muted" style="margin-top:6px;">Reference <strong>${clean}</strong> could not be matched to an active Oshodi-Isolo Local Government notice. Confirm with the Revenue Department on <a href="tel:014931800" class="osh-link">01-493-1800</a> or <a href="/report" class="osh-link">request a compliance check</a> before making payment.</p>`;
    }
  }

  root.querySelector("#vForm").addEventListener("submit", e => { e.preventDefault(); verify(root.querySelector("#vInput").value); });
  root.querySelectorAll("[data-code]").forEach(b => b.addEventListener("click", () => { root.querySelector("#vInput").value = b.dataset.code; verify(b.dataset.code); }));

  function renderFees(q) {
    const low = (q || "").trim().toLowerCase();
    const rows = FEES.filter(f => !low || f.name.toLowerCase().includes(low) || f.dept.toLowerCase().includes(low));
    root.querySelector("#fBody").innerHTML = rows.map(f => `
      <tr>
        <td><strong>${f.name}</strong></td>
        <td class="osh-muted">${f.dept}</td>
        <td><strong>${f.fee}</strong></td>
        <td class="osh-muted">${f.time}</td>
        <td><a href="${f.href}" class="osh-link">${f.cta} ${ICONS.arrow}</a></td>
      </tr>
    `).join("");
  }
  root.querySelector("#fSearch").addEventListener("input", e => renderFees(e.target.value));
  renderFees("");
}

// 3. LGA VS LCDA STREET FINDER (/ward-finder)
function renderWardFinder(root) {
  const STREETS = [
    { area: "Oyetayo Street, Bolade, Arena Market, Oshodi Interchange", council: "Oshodi-Isolo LGA", ward: "Ward A — Oshodi / Bolade", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Main Oshodi-Isolo LGA Secretariat — LGA ID Certificates, Marriage Registry, and Bolade permits." },
    { area: "Brown Street, Oshodi Market, Orile Oshodi, Agege Motor Rd", council: "Oshodi-Isolo LGA", ward: "Ward B — Orile Oshodi", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Direct jurisdiction of Oshodi-Isolo Local Government." },
    { area: "Mafoluku Road, Old Ewu Rd, Omilade St, St. Paul, Makinde", council: "Oshodi-Isolo LGA", ward: "Ward C — Mafoluku", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Served by Mafoluku PHC and Bolade Secretariat." },
    { area: "Shogunle, Ladipo, Fatai Atere, Post Office", council: "Oshodi-Isolo LGA", ward: "Ward D — Shogunle", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Served by Shogunle PHC and Bolade Secretariat." },
    { area: "Alasia, Airport Road (Oshodi side), Charity", council: "Oshodi-Isolo LGA", ward: "Ward E — Shogunle / Alasia", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Direct jurisdiction of Oshodi-Isolo Local Government." },
    { area: "Ewutuntun, Adeyemi St, Oja-Oke, Afariogun", council: "Oshodi-Isolo LGA", ward: "Ewutuntun / Afariogun", secretariat: "72 Oyetayo Street, Bolade, Oshodi", note: "Direct jurisdiction of Oshodi-Isolo Local Government." },
    { area: "Isolo Road, Osolo Way, Ire-Akari Estate", council: "Isolo LCDA (Oshodi-Isolo LGA)", ward: "Ward F — Isolo / Ire-Akari", secretariat: "Isolo LCDA Secretariat, Osolo Way (LGA Certs at Bolade)", note: "Day-to-day LCDA permits at Osolo Way; statutory LGA ID certificates at Bolade." },
    { area: "Ajao Estate, International Airport Rd, Chivita", council: "Isolo LCDA (Oshodi-Isolo LGA)", ward: "Ward G — Ajao Estate", secretariat: "Isolo LCDA Secretariat, Osolo Way, Isolo", note: "Local permits at Isolo LCDA; statutory LGA certificates at Bolade." },
    { area: "Ilasamaja, Sadiku, Apapa-Oshodi Exp. (Ilasa)", council: "Isolo LCDA (Oshodi-Isolo LGA)", ward: "Ward H — Ilasamaja", secretariat: "Isolo LCDA Secretariat, Osolo Way, Isolo", note: "Administered by Isolo LCDA within Oshodi-Isolo LGA." },
    { area: "Okota Road, Ago Palace Way, Cele Express", council: "Isolo LCDA (Oshodi-Isolo LGA)", ward: "Ward I — Okota", secretariat: "Isolo LCDA Secretariat, Osolo Way, Isolo", note: "Local permits at Isolo LCDA; statutory LGA certificates at Bolade." },
    { area: "Ishagatedo, Alagbeji", council: "Isolo LCDA (Oshodi-Isolo LGA)", ward: "Ward J — Ishagatedo", secretariat: "Isolo LCDA Secretariat, Osolo Way, Isolo", note: "Administered locally by Isolo LCDA." },
    { area: "Oke-Afa, Jakande Estate, Ejigbo Central, Bucknor", council: "Ejigbo LCDA (Oshodi-Isolo LGA)", ward: "Ward K — Oke-Afa / Ejigbo", secretariat: "Ejigbo LCDA Secretariat, Egbe-Isolo Rd, Ejigbo", note: "Day-to-day LCDA services at Ejigbo; statutory Oshodi-Isolo LGA certificates at Bolade." }
  ];

  root.innerHTML = shell(
    "Street & Ward Finder",
    "Oshodi-Isolo LGA overlaps with Isolo LCDA and Ejigbo LCDA. Search your street or neighbourhood below to confirm your exact council, ward, and secretariat before visiting.",
    `
      <div class="osh-card osh-narrow" style="margin-bottom:32px;">
        <label class="osh-label" for="sQuery">Search by street, estate, market, or bus stop</label>
        <input id="sQuery" class="osh-input" type="search" placeholder="e.g. Oyetayo Street, Mafoluku, Okota, Ajao Estate, Jakande..." />
      </div>
      <div id="sList" class="osh-stack"></div>
    `,
    { img: "/assets/oshodi-day-poster.jpg", crumb: "Jurisdiction & Wards", meta: [{ label: "Councils Covered", value: "Oshodi-Isolo LGA, Isolo & Ejigbo LCDAs" }, { label: "Main Secretariat", value: "72 Oyetayo St, Bolade" }, { label: "Lookup Speed", value: "Instant Street Search" }] }
  );

  function draw(q) {
    const low = (q || "").trim().toLowerCase();
    const rows = STREETS.filter(s => !low || s.area.toLowerCase().includes(low) || s.ward.toLowerCase().includes(low) || s.council.toLowerCase().includes(low));
    root.querySelector("#sList").innerHTML = rows.map(s => `
      <div class="osh-row-card">
        <div>
          <div class="osh-meta-row" style="justify-content:flex-start;gap:14px;">
            <span class="osh-tag">${s.council}</span>
            <span class="osh-muted">${s.ward}</span>
          </div>
          <h3 style="margin-top:6px;">${s.area}</h3>
          <p class="osh-muted" style="margin-top:4px;"><strong>Secretariat:</strong> ${s.secretariat}</p>
          <p class="osh-muted" style="margin-top:2px;font-size:13px;">${s.note}</p>
        </div>
        <div class="osh-row-actions">
          <a href="/report?ward=${encodeURIComponent(s.ward.replace(/^Ward [A-Z0-9]+\s*[—–-]\s*/i, ''))}" class="osh-btn osh-btn-primary">Report Issue</a>
          <a href="/lga-id?ward=${encodeURIComponent(s.ward.replace(/^Ward [A-Z0-9]+\s*[—–-]\s*/i, ''))}" class="osh-btn osh-btn-outline">Pre-Apply</a>
        </div>
      </div>
    `).join("") || `<div class="osh-card"><p class="osh-muted">No matching street found. Call +234 1 493 1800 or use the WhatsApp Desk for assistance.</p></div>`;
  }
  root.querySelector("#sQuery").addEventListener("input", e => draw(e.target.value));
  draw("");
}

// 4. 30-SECOND STREET ISSUE REPORTER (/report)
function renderReport(root) {
  const SLA_MAP = {
    "Uncollected Refuse Heap": "24 hours",
    "Blocked Drainage / Gutter": "48 hours",
    "Faulty Solar Streetlight": "72 hours",
    "Pothole / Damaged Road": "7 working days",
    "Revenue / Notice Verification Query": "24 hours"
  };

  root.innerHTML = shell(
    "Report a Street Issue",
    "Log a blocked drain, faulty solar streetlight, pothole, or refuse heap in 30 seconds. Receive a trackable reference number, response timeline, and formal escalation route.",
    `
      <div class="osh-metrics">
        <div class="osh-metric"><span>Refuse Clearance SLA</span><strong>24 hrs</strong></div>
        <div class="osh-metric"><span>Blocked Drainage SLA</span><strong>48 hrs</strong></div>
        <div class="osh-metric"><span>Solar Streetlight SLA</span><strong>72 hrs</strong></div>
        <div class="osh-metric"><span>Road Patching SLA</span><strong>7 days</strong></div>
      </div>

      <div class="osh-assist-bar">
        <span>${ICONS.check} <strong>Complainant Protection:</strong> Design specification: in production, complainant phone numbers are restricted to authorized desk officers and records are append-only. In this demo, please use test/synthetic details only.</span>
      </div>

      <div class="osh-split">
        <div class="osh-card">
          <h2 style="margin:0 0 4px;font-size:20px;">New Street Report</h2>
          <p class="osh-muted" style="margin-bottom:18px;">Routed automatically to the responsible department while keeping your ward councillor informed.</p>
          <form id="rForm" class="osh-form">
            <div class="osh-grid-2">
              <div>
                <label class="osh-label" for="rType">Issue Type</label>
                <select id="rType" class="osh-input">
                  <option>Faulty Solar Streetlight</option>
                  <option>Blocked Drainage / Gutter</option>
                  <option>Pothole / Damaged Road</option>
                  <option>Uncollected Refuse Heap</option>
                  <option>Revenue / Notice Verification Query</option>
                </select>
              </div>
              <div>
                <label class="osh-label" for="rWard">Ward / Area</label>
                <select id="rWard" class="osh-input">
                  <option>Oshodi / Bolade</option><option>Orile Oshodi</option><option>Mafoluku</option>
                  <option>Shogunle</option><option>Shogunle / Alasia</option><option>Ewutuntun</option>
                  <option>Isolo</option><option>Ajao Estate</option><option>Ilasamaja</option>
                  <option>Okota</option><option>Ishagatedo</option><option>Oke-Afa / Ejigbo</option>
                </select>
              </div>
            </div>
            <div>
              <label class="osh-label" for="rStreet">Street Name &amp; Nearest Bus Stop</label>
              <div class="osh-inline-form">
                <input id="rStreet" class="osh-input" type="text" placeholder="e.g. 14 Omilade Street, Mafoluku" required />
                <button type="button" id="rGps" class="osh-btn osh-btn-outline">${ICONS.pin} Pin GPS</button>
              </div>
              <small id="rGpsMsg" class="osh-muted" style="display:block;margin-top:4px;"></small>
            </div>
            <div>
              <label class="osh-label" for="rPhoto">Photo Proof (Optional)</label>
              <label class="osh-upload" for="rPhoto">
                ${ICONS.upload} <span>Select or snap a photo</span>
                <input id="rPhoto" type="file" accept="image/*" capture="environment" style="display:none;" />
                <img id="rPreview" alt="Preview" style="display:none;max-height:140px;margin-top:10px;border-radius:8px;" />
              </label>
            </div>
            <div>
              <label class="osh-label" for="rPhone">Phone / WhatsApp (Restricted — Status Updates Only)</label>
              <input id="rPhone" class="osh-input" type="tel" placeholder="0803 000 0000" required />
            </div>
            <button type="submit" class="osh-btn osh-btn-primary">Submit Report &amp; Generate Ticket ${ICONS.arrow}</button>
          </form>
          <div id="rDone" class="osh-notice ok" style="display:none;"></div>
        </div>

        <div class="osh-stack">
          <div class="osh-card">
            <h3>Track Ticket or Escalate Unresolved Case</h3>
            <p class="osh-muted" style="margin:4px 0 12px;">Enter your <code>OSH-2027-XXXX</code> reference (try <code>OSH-2027-1418</code>).</p>
            <form id="tForm" class="osh-inline-form">
              <input id="tIn" class="osh-input" type="text" placeholder="OSH-2027-1418" required />
              <button type="submit" class="osh-btn osh-btn-outline">Track</button>
            </form>
            <div id="tOut" style="margin-top:12px;"></div>
          </div>
          <div class="osh-card">
            <h3>Recent Community Reports</h3>
            <div id="rRecent" class="osh-stack" style="margin-top:12px;gap:12px;"></div>
          </div>
        </div>
      </div>
    `,
    { img: "/assets/banner-report.jpg", crumb: "Citizen Reporting & SLAs", meta: [{ label: "Submission Time", value: "Under 30 Seconds" }, { label: "Routing", value: "Department Queue + Ward View" }, { label: "Safeguard", value: "Immutable Audit + Appeal Route" }] }
  );

  function renderRecent() {
    const list = getStore("oshodi_tickets", SEED_TICKETS).slice(0, 4);
    root.querySelector("#rRecent").innerHTML = list.map(t => `
      <div style="border-bottom:1px solid var(--border);padding-bottom:10px;">
        <div class="osh-meta-row"><strong>${t.id}</strong><span class="osh-tag">${t.status}</span></div>
        <div style="font-size:14px;font-weight:600;margin-top:3px;">${t.type} — ${t.ward}</div>
        <div class="osh-muted" style="font-size:12.5px;">${t.street}${t.sla ? " &middot; Target: " + t.sla : ""}</div>
      </div>
    `).join("");
  }

  root.querySelector("#rPhoto").addEventListener("change", e => {
    const f = e.target.files?.[0];
    if (f) { const img = root.querySelector("#rPreview"); img.src = URL.createObjectURL(f); img.style.display = "block"; }
  });

  root.querySelector("#rGps").addEventListener("click", () => {
    const msg = root.querySelector("#rGpsMsg");
    if (!navigator.geolocation) { msg.textContent = "GPS unavailable on this browser."; return; }
    msg.textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      pos => {
        const c = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        msg.textContent = `Pinned: ${c}`;
        const inp = root.querySelector("#rStreet");
        if (!inp.value.includes("GPS:")) inp.value = `${inp.value} (GPS: ${c})`.trim();
      },
      () => { msg.textContent = "Location permission declined — type your street name above."; }
    );
  });

  preselectWard(root.querySelector("#rWard"));

  root.querySelector("#rForm").addEventListener("submit", async e => {
    e.preventDefault();
    const out = root.querySelector("#rDone");
    const phone = root.querySelector("#rPhone").value.trim();
    if (!isValidPhone(phone)) {
      out.className = "osh-notice err";
      out.style.display = "block";
      out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Invalid Phone Number</div><p class="osh-muted" style="margin-top:4px;">Enter a valid 10–14 digit Nigerian phone number (e.g. 0803 000 0000).</p>`;
      root.querySelector("#rPhone").focus();
      return;
    }
    const type = root.querySelector("#rType").value;
    const ward = root.querySelector("#rWard").value;
    const street = root.querySelector("#rStreet").value.trim();
    const photoFile = root.querySelector("#rPhoto").files?.[0];
    const photoName = photoFile ? photoFile.name : null;
    const id = makeId("OSH");
    const sla = SLA_MAP[type] || "72 hours";
    const dept = (type.includes("Drainage") || type.includes("Refuse")) ? "Environmental Health" : (type.includes("Revenue") ? "Revenue & Commerce" : "Works & Infrastructure");
    let rec = { id, type, ward, street, phone, photoName, dept, sla, assignee: "Unassigned", status: "Logged — Routed", date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) };

    try {
      const resp = await fetch("/api/v2/oshodi/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "ticket", ...rec }) });
      if (!resp.ok) {
        let msg = `Server rejected report (HTTP ${resp.status}).`;
        try { const errJ = await resp.json(); if (errJ?.message) msg = errJ.message; } catch {}
        out.className = "osh-notice err";
        out.style.display = "block";
        out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Report Not Logged</div><p class="osh-muted" style="margin-top:4px;">${msg} Please retry or call 01-493-1800.</p>`;
        return;
      }
      const j = await resp.json();
      if (j?.data) rec = { ...rec, ...j.data };
    } catch {
      out.className = "osh-notice err";
      out.style.display = "block";
      out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Report Not Logged (Offline)</div><p class="osh-muted" style="margin-top:4px;">Could not reach the council server. Your draft is preserved — reconnect and retry, or call 01-493-1800.</p>`;
      return;
    }

    const list = getStore("oshodi_tickets", SEED_TICKETS);
    list.unshift(rec);
    saveStore("oshodi_tickets", list);
    renderRecent();

    const wa = encodeURIComponent(`Oshodi-Isolo Service Ticket ${rec.id} | ${type} | ${ward} | ${street} | Target SLA: ${sla}`);
    out.className = "osh-notice ok";
    out.style.display = "block";
    out.innerHTML = `
      <div class="osh-notice-title">${ICONS.check} Ticket ${rec.id} Logged (Target Response: ${sla})</div>
      <p class="osh-muted" style="margin:6px 0 12px;">Routed to <strong>${dept}</strong> and visible in the <strong>${ward}</strong> Ward Operations Queue.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="https://wa.me/23414931800?text=${wa}" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-primary">Send Copy via WhatsApp</a>
        <a href="/dashboard" class="osh-btn osh-btn-outline">Open Operations Portal</a>
      </div>`;
    e.target.reset();
    root.querySelector("#rPreview").style.display = "none";
  });

  async function renderTrackResult(q) {
    const list = getStore("oshodi_tickets", SEED_TICKETS);
    let idx = list.findIndex(t => t.id.toUpperCase() === q);
    try {
      const r = await fetch(`/api/v2/oshodi/submissions?type=tickets&id=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (r.ok) {
        const j = await r.json();
        if (j?.data) {
          if (idx === -1) { list.unshift(j.data); idx = 0; }
          else { list[idx] = { ...list[idx], ...j.data }; }
          saveStore("oshodi_tickets", list);
        }
      }
    } catch {}
    const out = root.querySelector("#tOut");
    if (idx === -1) {
      out.innerHTML = `<div class="osh-notice err">Ticket <strong>${q}</strong> not found. Try OSH-2027-1418.</div>`;
      return;
    }
    const hit = list[idx];
    const canAppeal = hit.status !== "Resolved" && !hit.escalated;
    out.innerHTML = `
      <div class="osh-notice ${hit.escalated ? "warn" : "ok"}">
        <div class="osh-notice-title">${hit.id} &middot; ${hit.status}</div>
        <div class="osh-muted" style="margin-top:4px;">${hit.type} (${hit.ward}) &middot; ${hit.dept}</div>
        ${hit.escalated ? `<div class="osh-muted" style="margin-top:6px;font-size:12.5px;"><strong>Escalated to Council Manager:</strong> ${hit.escalationNote || "Unresolved past expected timeline"}</div>` : ""}
        ${canAppeal ? `<div style="margin-top:12px;"><button type="button" id="tAppealBtn" class="osh-btn osh-btn-outline" style="padding:7px 12px;font-size:12.5px;">Appeal / Escalate Unresolved Case</button></div>` : ""}
      </div>`;
    const btn = out.querySelector("#tAppealBtn");
    if (btn) {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        const note = "Resident formally appealed for supervisory review (" + new Date().toLocaleDateString("en-GB") + ")";
        try {
          const r = await fetch("/api/v2/oshodi/submissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "ticket", id: list[idx].id, status: "Escalated — Council Manager", escalated: true, escalationNote: note }) });
          if (!r.ok) throw new Error("HTTP " + r.status);
          list[idx].escalated = true;
          list[idx].status = "Escalated — Council Manager";
          list[idx].escalationNote = note;
          saveStore("oshodi_tickets", list);
          renderRecent();
          renderTrackResult(q);
        } catch {
          btn.disabled = false;
          out.insertAdjacentHTML("beforeend", `<div class="osh-notice err" style="margin-top:8px;">Could not submit escalation — check your connection and retry.</div>`);
        }
      });
    }
  }

  root.querySelector("#tForm").addEventListener("submit", e => {
    e.preventDefault();
    renderTrackResult(root.querySelector("#tIn").value.trim().toUpperCase());
  });

  renderRecent();
}

// 5. DEDICATED CITIZEN SERVICE PAGES (/lga-id, /marriage-registry, /shop-permit, /tech-hub, + /apply fallback)
function nextBusinessDay(offsetDays = 1) {
  const holidays = new Set(["2026-12-25", "2026-12-26", "2027-01-01"]);
  const d = new Date(Date.now() + offsetDays * 86400000);
  while (d.getDay() === 0 || d.getDay() === 6 || holidays.has(d.toISOString().split("T")[0])) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().split("T")[0];
}

function isClosedDay(iso) {
  if (!iso) return false;
  const holidays = new Set(["2026-12-25", "2026-12-26", "2027-01-01"]);
  const [y, m, day] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, day);
  return dt.getDay() === 0 || dt.getDay() === 6 || holidays.has(iso);
}

function openBookingSlip(rec) {
  const w = window.open("", "_blank", "width=760,height=840");
  if (!w) return;
  w.document.write(`<!doctype html><html><head><title>Booking Slip — ${rec.id}</title><style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#131313;padding:36px;max-width:680px;margin:0 auto;line-height:1.55}
    .head{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #0f4531;padding-bottom:16px;margin-bottom:24px}
    .badge{background:#0f4531;color:#fff;padding:6px 12px;border-radius:6px;font-weight:700;font-size:13px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;margin:20px 0;padding:18px;border:1px solid #e5e7eb;border-radius:10px}
    .grid span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#666}
    .grid strong{font-size:14.5px}
    ul{padding-left:18px;font-size:13.5px;color:#333}
    .foot{margin-top:28px;padding-top:14px;border-top:1px solid #e5e7eb;font-size:12px;color:#666}
    @media print{.noprint{display:none}}
  </style></head><body>
    <div class="head">
      <div><strong style="font-size:18px;color:#0f4531;">Oshodi-Isolo Local Government</strong><div style="font-size:12.5px;color:#555;">72 Oyetayo Street, Bolade, Oshodi, Lagos State</div></div>
      <div class="badge">${rec.id}</div>
    </div>
    <h2 style="margin:0 0 6px;">Official Pre-Application Booking Slip</h2>
    <p style="margin:0;color:#555;font-size:14px;">Present this slip (printed or on your phone) at the Secretariat counter for fast-track verification.</p>
    <div class="grid">
      <div><span>Service</span><strong>${rec.service}</strong></div>
      <div><span>Official Fee</span><strong>${rec.fee}</strong></div>
      <div><span>Applicant Name</span><strong>${rec.name}</strong></div>
      <div><span>Ward / Area</span><strong>${rec.ward}</strong></div>
      <div><span>Appointment Date</span><strong>${rec.date}</strong></div>
      <div><span>Time Slot</span><strong>${rec.slot}</strong></div>
      <div><span>Location / Counter</span><strong>${rec.location}</strong></div>
      <div><span>Uploaded Files</span><strong>${rec.docs && rec.docs.length ? rec.docs.join(", ") : "None (bring originals)"}</strong></div>
    </div>
    <h3 style="font-size:14px;margin:18px 0 8px;">Required Originals to Bring</h3>
    <ul>${(rec.checklist || []).map(d => `<li>${d}</li>`).join("")}</ul>
    <div class="foot">Notice: Official fees are payable strictly into designated Oshodi-Isolo Local Government revenue accounts — never cash to unauthorized middlemen. Helpline: 01-493-1800.</div>
    <p class="noprint" style="margin-top:20px;"><button onclick="window.print()" style="background:#0f4531;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:600;cursor:pointer;">Print / Save as PDF</button></p>
  </body></html>`);
  w.document.close();
}

const SERVICE_PAGES = {
  lgid: {
    route: "/lga-id",
    short: "LGA ID Certificate",
    title: "Local Government Identification Certificate",
    sub: "Pre-apply online for NYSC mobilization, university admissions, scholarships, and employment verification.",
    fee: "₦2,500",
    time: "Same-day collection · Room 12",
    location: "72 Oyetayo Street, Bolade",
    img: "/assets/oshodi-day-poster.jpg",
    crumb: "LGA ID Certificate",
    dateLabel: "Preferred Collection Date (Mon–Fri)",
    submitLabel: "Submit Application & Book Collection Slot",
    uploadHint: "Upload NIN Slip, Passport Photo, or Utility Bill (JPG, PNG, PDF · max 5 MB)",
    steps: [
      ["01", "Pre-Apply & Upload ID", "Submit your personal details and attach your NIN slip or address proof online."],
      ["02", "Download Booking Slip", "Receive an instant APP-2027 reference code and printable slip."],
      ["03", "Same-Day Collection", "Present your originals at Room 12, 72 Oyetayo Street for immediate issuance."]
    ],
    extraHtml: `
      <div>
        <label class="osh-label" for="aExtra">Purpose of Certificate</label>
        <select id="aExtra" class="osh-input">
          <option>NYSC Mobilization</option>
          <option>University / Polytechnic Admission</option>
          <option>Employment / Bank KYC</option>
          <option>Scholarship / Bursary Application</option>
        </select>
      </div>`,
    docs: ["Valid NIN Slip or National ID Card", "2 recent passport photographs (white background)", "LASRRA Card or Utility Bill showing Oshodi-Isolo address", "CDA attestation letter or school admission letter"]
  },
  marriage: {
    route: "/marriage-registry",
    short: "Marriage Registry",
    title: "Statutory Marriage Registry",
    sub: "File your statutory marriage notice, review required documents, and reserve your ceremony date at Bolade Secretariat.",
    fee: "₦21,000",
    time: "21-day statutory notice period",
    location: "Marriage Registry, Bolade Secretariat",
    img: "/assets/banner-report.jpg",
    crumb: "Marriage Registry",
    dateLabel: "Preferred Notice Filing Date (Mon–Fri)",
    submitLabel: "Reserve Marriage Registry Slot",
    uploadHint: "Upload Birth Certificates / Age Declarations & IDs (JPG, PNG, PDF · max 5 MB)",
    steps: [
      ["01", "File Statutory Notice", "Book your notice filing appointment and upload both partners' IDs online."],
      ["02", "21-Day Statutory Notice", "Your notice is published at the Registry as required under the Marriage Act."],
      ["03", "Ceremony & Certificate", "Attend with two adult witnesses to receive your official statutory certificate."]
    ],
    extraHtml: `
      <div class="osh-grid-2">
        <div><label class="osh-label" for="aExtra">Partner's Full Name</label><input id="aExtra" class="osh-input" type="text" placeholder="e.g. Amina Yusuf" required /></div>
        <div>
          <label class="osh-label" for="aExtra2">Booking Type</label>
          <select id="aExtra2" class="osh-input"><option>21-Day Statutory Notice</option><option>Special Marriage Licence</option></select>
        </div>
      </div>`,
    docs: ["Birth Certificate or Sworn Age Declaration (both partners)", "2 passport photographs each (white background)", "Valid Government ID (NIN / International Passport / Driver's Licence)", "Two adult witnesses with valid ID on ceremony date"]
  },
  shop: {
    route: "/shop-permit",
    short: "Shop & Kiosk Permit",
    title: "Shop, Kiosk & Signage Permit",
    sub: "Register or renew your market stall, lock-up shop, or business signage permit directly with a QR-verifiable council receipt.",
    fee: "₦10,000 – ₦25,000 / yr",
    time: "24 – 48 hours processing",
    location: "Revenue & Commerce Unit, Bolade",
    img: "/assets/banner-sme.jpg",
    crumb: "Shop & Kiosk Permit",
    dateLabel: "Preferred Verification Date (Mon–Fri)",
    submitLabel: "Submit Permit Application",
    uploadHint: "Upload Previous Receipt (if renewing) or Owner ID (JPG, PNG, PDF · max 5 MB)",
    steps: [
      ["01", "Register Shop Details", "Enter your shop address, market zone, and owner ID to avoid unauthorized touts."],
      ["02", "Official Account Assessment", "Receive your official fee assessment payable strictly to council bank accounts."],
      ["03", "QR-Verifiable Permit", "Collect your laminated permit verifiable anytime on the Verify Notice portal."]
    ],
    extraHtml: `
      <div class="osh-grid-2">
        <div><label class="osh-label" for="aExtra">Business / Shop Name</label><input id="aExtra" class="osh-input" type="text" placeholder="e.g. Bolade Electronics & Co." required /></div>
        <div>
          <label class="osh-label" for="aExtra2">Market / Commercial Zone</label>
          <select id="aExtra2" class="osh-input"><option>Oshodi Market</option><option>Arena Market / Bolade</option><option>Mafoluku / Shogunle</option><option>Isolo / Okota Corridor</option><option>Ajao Estate / Ilasamaja</option></select>
        </div>
      </div>`,
    docs: ["Exact shop address or market stall number", "Business owner's NIN or valid government ID", "Previous council receipt (for renewals only)", "Zero cash to unauthorized touts — official account payment only"]
  },
  techhub: {
    route: "/tech-hub",
    short: "Oshodi Tech Hub & Bursaries",
    title: "Oshodi Tech Hub & Student Bursaries",
    sub: "Apply for free council-sponsored training in Software Development, UX Design, Cybersecurity & AI Automation, or WAEC/JAMB bursary support.",
    fee: "Free (Council Sponsored)",
    time: "Rolling Cohort Onboarding",
    location: "Bolade Tech Hub & Isolo Civic Centre",
    img: "/assets/banner-techhub.jpg",
    crumb: "Oshodi Tech Hub & Bursaries",
    dateLabel: "Preferred Screening Date (Mon–Fri)",
    submitLabel: "Submit Tech Hub / Bursary Application",
    uploadHint: "Upload School ID, NIN, or Oshodi-Isolo Residency Proof (JPG, PNG, PDF · max 5 MB)",
    steps: [
      ["01", "Choose Your Track", "Select Software Dev, UX Design, Cybersecurity, AI Automation, or WAEC/JAMB Bursary."],
      ["02", "Attend Brief Screening", "Verify Oshodi-Isolo residency at Bolade Tech Hub or Isolo Civic Centre."],
      ["03", "Start Learning Free", "Join Cohort 1 with workspace access, mentorship, and zero tuition fees."]
    ],
    extraHtml: `
      <div class="osh-grid-2">
        <div>
          <label class="osh-label" for="aExtra">Program / Learning Track</label>
          <select id="aExtra" class="osh-input">
            <option>Software Development (Web & Mobile)</option>
            <option>UX / Product Design</option>
            <option>Cybersecurity & Cloud Foundations</option>
            <option>AI Automation & Data Analytics</option>
            <option>WAEC / JAMB & Undergraduate Bursary</option>
          </select>
        </div>
        <div>
          <label class="osh-label" for="aExtra2">Preferred Centre</label>
          <select id="aExtra2" class="osh-input"><option>Bolade Tech Hub (72 Oyetayo St)</option><option>Isolo Civic Centre</option></select>
        </div>
      </div>`,
    docs: ["Oshodi-Isolo residency proof (Utility Bill, LASRRA, or CDA letter)", "Valid School ID or NIN (Ages 16–35 for Tech Hub; SS3/Undergrad for Bursaries)", "Active WhatsApp number for cohort & screening notifications", "No fees required — 100% sponsored by Oshodi-Isolo Local Government"]
  }
};

function renderServicePage(root, key) {
  const cfg = SERVICE_PAGES[key] || SERVICE_PAGES.lgid;
  const others = Object.entries(SERVICE_PAGES).filter(([k]) => k !== key);
  let uploadedFiles = [];

  root.innerHTML = shell(
    cfg.title,
    cfg.sub,
    `
      <div class="osh-steps">
        ${cfg.steps.map(([num, st, sd]) => `<div class="osh-step"><span>${num}</span><div><strong>${st}</strong><p>${sd}</p></div></div>`).join("")}
      </div>

      <div class="osh-assist-bar">
        <span>${ICONS.phone} Prefer to book by phone or need help in <strong>English, Yorùbá or Pidgin</strong>? Call <a href="tel:014931800" class="osh-link">01-493-1800</a> (Mon–Fri, 8 AM – 4 PM).</span>
      </div>

      <div class="osh-split">
        <div class="osh-card">
          <div class="osh-meta-row" style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border);">
            <div>
              <h2 style="margin:0;font-size:19px;font-weight:700;">Applicant Details</h2>
              <span class="osh-muted" style="font-size:13px;">${cfg.time} &middot; ${cfg.location}</span>
            </div>
            <span class="osh-tag">Official Fee: ${cfg.fee}</span>
          </div>
          <form id="aForm" class="osh-form">
            <div><label class="osh-label" for="aName">Full Name (as on NIN / ID)</label><input id="aName" class="osh-input" type="text" required placeholder="e.g. Ibrahim Adeyemi" /></div>
            <div class="osh-grid-2">
              <div><label class="osh-label" for="aPhone">Phone / WhatsApp Number</label><input id="aPhone" class="osh-input" type="tel" required placeholder="0803 000 0000" /></div>
              <div>
                <label class="osh-label" for="aWard">Ward / Neighbourhood</label>
                <select id="aWard" class="osh-input">
                  <option>Oshodi / Bolade</option><option>Orile Oshodi</option><option>Mafoluku</option>
                  <option>Shogunle</option><option>Ewutuntun</option><option>Isolo</option><option>Ajao Estate</option><option>Okota</option><option>Ilasamaja</option>
                </select>
              </div>
            </div>
            ${cfg.extraHtml}
            <div class="osh-grid-2">
              <div>
                <label class="osh-label" for="aDate">${cfg.dateLabel}</label>
                <input id="aDate" class="osh-input" type="date" required />
                <small id="aDateErr" class="osh-field-err" style="display:none;"></small>
              </div>
              <div>
                <label class="osh-label" for="aSlot">Available Time Slot</label>
                <select id="aSlot" class="osh-input">
                  <option value="09:00 AM – 10:30 AM">09:00 AM – 10:30 AM (6 slots left)</option>
                  <option value="11:00 AM – 01:00 PM">11:00 AM – 01:00 PM (4 slots left)</option>
                  <option value="02:00 PM – 03:30 PM">02:00 PM – 03:30 PM (8 slots left)</option>
                </select>
              </div>
            </div>
            <div>
              <label class="osh-label" for="aFiles">Supporting Documents (Optional Pre-Upload · Encrypted under NDPA)</label>
              <label class="osh-upload" for="aFiles">
                ${ICONS.upload} <span>${cfg.uploadHint}</span>
                <input id="aFiles" type="file" accept=".jpg,.jpeg,.png,.pdf" multiple />
              </label>
              <small id="aFileErr" class="osh-field-err" style="display:none;"></small>
              <div id="aFileList" class="osh-file-list"></div>
            </div>
            <label class="osh-consent">
              <input type="checkbox" required />
              <span>I consent to Oshodi-Isolo Local Government processing my details and uploaded documents in compliance with the Nigeria Data Protection Act (NDPA). <a href="/privacy" class="osh-link">Privacy Policy</a></span>
            </label>
            <button type="submit" id="aSubmitBtn" class="osh-btn osh-btn-primary">${cfg.submitLabel} ${ICONS.arrow}</button>
          </form>
          <div id="aDone" class="osh-notice ok" style="display:none;"></div>
        </div>

        <div class="osh-stack">
          <div class="osh-card">
            <span class="osh-tag">Required Originals</span>
            <h3 style="margin-top:12px;">What to Bring for Verification</h3>
            <p class="osh-muted" style="margin:4px 0 14px;">${cfg.location} &middot; ${cfg.time}</p>
            <ul class="osh-checklist">${cfg.docs.map(d => `<li>${ICONS.check} <span>${d}</span></li>`).join("")}</ul>
          </div>

          <div class="osh-card">
            <h3>Track Existing Application</h3>
            <p class="osh-muted" style="margin:4px 0 12px;">Enter your <code>APP-2027-XXXX</code> reference code.</p>
            <form id="aTrackForm" class="osh-inline-form">
              <input id="aTrackIn" class="osh-input" type="text" placeholder="APP-2027-3019" required />
              <button type="submit" class="osh-btn osh-btn-outline">Check</button>
            </form>
            <div id="aTrackOut" style="margin-top:12px;"></div>
          </div>

          <div class="osh-card">
            <h3>Other Citizen Services</h3>
            <div class="osh-stack" style="gap:10px;margin-top:10px;">
              ${others.map(([, o]) => `<a href="${o.route}" class="osh-link" style="justify-content:space-between;width:100%;padding:8px 0;border-bottom:1px solid var(--border);"><span>${o.short}</span>${ICONS.arrow}</a>`).join("")}
              <a href="/verify" class="osh-link" style="justify-content:space-between;width:100%;padding:8px 0 0;"><span>Official Fee Schedule &amp; Notice Verification</span>${ICONS.arrow}</a>
            </div>
          </div>
        </div>
      </div>
    `,
    {
      img: cfg.img,
      crumb: cfg.crumb,
      meta: [
        { label: "Official Fee", value: cfg.fee },
        { label: "Turnaround", value: cfg.time },
        { label: "Location", value: cfg.location }
      ]
    }
  );

  const defDate = nextBusinessDay(1);
  const dateInput = root.querySelector("#aDate");
  const dateErr = root.querySelector("#aDateErr");
  dateInput.min = defDate;
  dateInput.value = defDate;

  function validateDate() {
    if (isClosedDay(dateInput.value)) {
      dateErr.textContent = "Secretariat is open Monday–Friday (excluding public holidays). Please select a weekday.";
      dateErr.style.display = "block";
      return false;
    }
    dateErr.style.display = "none";
    return true;
  }
  dateInput.addEventListener("change", validateDate);

  function renderFiles() {
    const listEl = root.querySelector("#aFileList");
    listEl.innerHTML = uploadedFiles.map((f, i) => `
      <span class="osh-file-chip">${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB) <button type="button" data-rm="${i}" aria-label="Remove">&times;</button></span>
    `).join("");
    listEl.querySelectorAll("button[data-rm]").forEach(btn => btn.addEventListener("click", () => {
      uploadedFiles.splice(Number(btn.dataset.rm), 1);
      renderFiles();
    }));
  }

  preselectWard(root.querySelector("#aWard"));

  root.querySelector("#aFiles").addEventListener("change", e => {
    const fileErr = root.querySelector("#aFileErr");
    const errs = [];
    const incoming = Array.from(e.target.files || []);
    for (const f of incoming) {
      if (f.size > 5 * 1024 * 1024) {
        errs.push(`${f.name} exceeds the 5 MB limit and was not attached.`);
        continue;
      }
      if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) {
        errs.push(`${f.name} is not a supported format (JPG, PNG, PDF only).`);
        continue;
      }
      if (uploadedFiles.length >= 3) {
        errs.push("Maximum of 3 files allowed.");
        break;
      }
      uploadedFiles.push({ name: f.name, size: f.size });
    }
    if (errs.length) {
      fileErr.textContent = errs.join(" ");
      fileErr.style.display = "block";
    } else {
      fileErr.style.display = "none";
    }
    e.target.value = "";
    renderFiles();
  });

  let lastRecord = null;

  root.querySelector("#aForm").addEventListener("submit", async e => {
    e.preventDefault();
    const out = root.querySelector("#aDone");
    if (!validateDate()) { dateInput.focus(); return; }
    const phone = root.querySelector("#aPhone").value.trim();
    if (!isValidPhone(phone)) {
      out.className = "osh-notice err";
      out.style.display = "block";
      out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Invalid Phone Number</div><p class="osh-muted" style="margin-top:4px;">Enter a valid 10–14 digit Nigerian phone number (e.g. 0803 000 0000).</p>`;
      root.querySelector("#aPhone").focus();
      return;
    }
    const btn = root.querySelector("#aSubmitBtn");
    btn.disabled = true;
    const name = root.querySelector("#aName").value.trim();
    const ward = root.querySelector("#aWard").value;
    const date = dateInput.value;
    const slot = root.querySelector("#aSlot").value;
    const extra1 = root.querySelector("#aExtra")?.value?.trim() || null;
    const extra2 = root.querySelector("#aExtra2")?.value?.trim() || null;
    const docs = uploadedFiles.map(f => f.name);
    let ref = makeId("APP");

    const payload = {
      kind: "app",
      id: ref,
      serviceKey: key,
      service: cfg.title,
      fee: cfg.fee,
      location: (key === "techhub" && extra2) ? extra2 : cfg.location,
      name,
      phone,
      ward,
      date,
      slot,
      detailPrimary: extra1,
      detailSecondary: extra2,
      docs,
      status: "Slot Confirmed"
    };

    try {
      const resp = await fetch("/api/v2/oshodi/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) {
        let msg = `Server rejected booking (HTTP ${resp.status}).`;
        try { const errJ = await resp.json(); if (errJ?.message) msg = errJ.message; } catch {}
        out.className = "osh-notice err";
        out.style.display = "block";
        out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Booking Not Confirmed</div><p class="osh-muted" style="margin-top:4px;">${msg}</p>`;
        btn.disabled = false;
        return;
      }
      const j = await resp.json();
      if (j?.data?.id) ref = j.data.id;
    } catch {
      out.className = "osh-notice err";
      out.style.display = "block";
      out.innerHTML = `<div class="osh-notice-title">${ICONS.alert} Booking Not Confirmed (Offline)</div><p class="osh-muted" style="margin-top:4px;">Could not reach the council server. Your details are preserved — reconnect and retry.</p>`;
      btn.disabled = false;
      return;
    }

    const apps = getStore("oshodi_applications", SEED_APPS);
    apps.unshift({ id: ref, service: cfg.title, name, ward, date, slot, detailPrimary: extra1, detailSecondary: extra2, docs, status: "Slot Confirmed" });
    saveStore("oshodi_applications", apps);

    lastRecord = { ...payload, id: ref, checklist: cfg.docs };
    const waText = encodeURIComponent(`Oshodi-Isolo Booking Confirmed | Ref: ${ref} | Service: ${cfg.title} | Name: ${name} | Date: ${date} (${slot}) | Location: ${payload.location}`);
    out.className = "osh-notice ok";
    out.style.display = "block";
    out.innerHTML = `
      <div class="osh-notice-title">${ICONS.check} Booking Confirmed — ${ref}</div>
      <p class="osh-muted" style="margin:6px 0 14px;">${name}, your slot for <strong>${cfg.title}</strong>${extra1 ? ` (${extra1})` : ""} is reserved for <strong>${date} (${slot})</strong> at ${payload.location}. Save your booking slip below.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" id="aPrintSlip" class="osh-btn osh-btn-primary">${ICONS.download} Print / Save Booking Slip</button>
        <a href="https://wa.me/23414931800?text=${waText}" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-outline">Send Copy to WhatsApp ${ICONS.arrow}</a>
      </div>`;
    out.querySelector("#aPrintSlip").addEventListener("click", () => openBookingSlip(lastRecord));

    e.target.reset();
    uploadedFiles = [];
    renderFiles();
    dateInput.value = defDate;
    btn.disabled = false;
  });

  root.querySelector("#aTrackForm").addEventListener("submit", async e => {
    e.preventDefault();
    const q = root.querySelector("#aTrackIn").value.trim().toUpperCase();
    let hit = null;
    try {
      const r = await fetch(`/api/v2/oshodi/submissions?type=apps&id=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (r.ok) { const j = await r.json(); if (j?.data) hit = j.data; }
    } catch {}
    if (!hit) hit = getStore("oshodi_applications", SEED_APPS).find(a => a.id.toUpperCase() === q);
    root.querySelector("#aTrackOut").innerHTML = hit
      ? `<div class="osh-notice ok"><div class="osh-notice-title">${hit.id} &middot; ${hit.status}</div><div class="osh-muted" style="margin-top:4px;">${hit.name} — ${hit.service} (${hit.date}${hit.slot ? ", " + hit.slot : ""})</div></div>`
      : `<div class="osh-notice err">Reference <strong>${q}</strong> not found. Try APP-2027-3019.</div>`;
  });
}

function renderApply(root) {
  const tab = new URLSearchParams(window.location.search).get("tab") || "lgid";
  renderServicePage(root, SERVICE_PAGES[tab] ? tab : "lgid");
}

// 6. PRIMARY HEALTH CENTRES & WELFARE (/phc)
function renderPhc(root) {
  const PHCS = [
    { name: "Oshodi / Bolade Flagship PHC", ward: "Oshodi / Bolade", address: "Oyetayo Street, beside LG Secretariat, Bolade", hours: "Open 24 Hours", imm: "Tue & Thu (8:30 AM – 2:00 PM)", anc: "Mon & Wed (8:30 AM – 1:00 PM)" },
    { name: "Mafoluku Primary Health Centre", ward: "Mafoluku", address: "Old Ewu Road, Mafoluku Junction", hours: "Mon – Sat, 8 AM – 6 PM", imm: "Tue & Fri (9:00 AM – 2:00 PM)", anc: "Wed (8:30 AM – 1:00 PM)" },
    { name: "Shogunle Primary Health Centre", ward: "Shogunle", address: "Opposite Shogunle Post Office, Agege Motor Rd", hours: "Mon – Sat, 8 AM – 6 PM", imm: "Mon & Thu (9:00 AM – 2:00 PM)", anc: "Tue (8:30 AM – 1:00 PM)" },
    { name: "Ewutuntun / Afariogun Health Post", ward: "Ewutuntun", address: "Afariogun Street, Ewutuntun, Oshodi", hours: "Mon – Fri, 8 AM – 4 PM", imm: "Wed (9:00 AM – 1:30 PM)", anc: "Thu (9:00 AM – 1:00 PM)" },
    { name: "Isolo Flagship Primary Health Centre", ward: "Isolo", address: "Osolo Way, Isolo", hours: "Open 24 Hours", imm: "Tue & Thu (8:30 AM – 2:00 PM)", anc: "Mon & Wed (8:30 AM – 1:00 PM)" },
    { name: "Ajao Estate / Okota Community PHC", ward: "Ajao Estate / Okota", address: "Off Okota Road / Ajao Estate Link", hours: "Mon – Sat, 8 AM – 5 PM", imm: "Tue & Fri (9:00 AM – 2:00 PM)", anc: "Thu (8:30 AM – 1:00 PM)" }
  ];

  root.innerHTML = shell(
    "Primary Health Centres & Welfare",
    "Locate accredited Primary Health Centres across Oshodi-Isolo with immunization days, maternal care schedules, emergency contacts, and elderly/widow welfare support.",
    `
      <div class="osh-toolbar" style="margin-bottom:24px;">
        <input id="phcQ" class="osh-input" type="search" placeholder="Filter by ward or street (Bolade, Mafoluku, Shogunle, Isolo)..." style="max-width:380px;" />
        <a href="tel:767" class="osh-btn osh-btn-primary" style="margin-left:auto;">${ICONS.phone} Emergency 767 / 112</a>
      </div>
      <div class="osh-grid-2" id="phcGrid"></div>
    `,
    { img: "/media/35a0e6e6cb59af58.jpg", crumb: "Health & Welfare", meta: [{ label: "Accredited PHCs", value: "6 Centres Mapped" }, { label: "24/7 Flagships", value: "Bolade & Isolo PHCs" }, { label: "Emergency Lines", value: "767 / 112 (Toll-Free)" }] }
  );

  function draw(q) {
    const low = (q || "").trim().toLowerCase();
    const list = PHCS.filter(p => !low || p.name.toLowerCase().includes(low) || p.ward.toLowerCase().includes(low) || p.address.toLowerCase().includes(low));
    root.querySelector("#phcGrid").innerHTML = list.map(p => `
      <article class="osh-card">
        <div class="osh-meta-row"><span class="osh-tag">${p.ward}</span><span class="osh-muted">${p.hours}</span></div>
        <h3 style="margin-top:8px;">${p.name}</h3>
        <p class="osh-muted" style="margin:4px 0 12px;">${p.address}</p>
        <div class="osh-kv">
          <span><strong>Immunization:</strong> ${p.imm}</span>
          <span><strong>Antenatal:</strong> ${p.anc}</span>
        </div>
        <div class="osh-card-foot" style="margin-top:14px;">
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + p.address)}" target="_blank" rel="noopener noreferrer" class="osh-link">${ICONS.pin} Directions</a>
          <a href="tel:+23414931800" class="osh-link">${ICONS.phone} 01-493-1800</a>
        </div>
      </article>
    `).join("") || `<div class="osh-card" style="grid-column:1/-1;"><h3>No Primary Health Centre matched "${q}"</h3><p class="osh-muted">Try searching Bolade, Mafoluku, Shogunle, Ewutuntun, Isolo, or Okota — or call the 24/7 emergency line <strong>767 / 112</strong> or Council Health Desk on <strong>01-493-1800</strong>.</p></div>`;
  }
  root.querySelector("#phcQ").addEventListener("input", e => draw(e.target.value));
  draw("");
}

// 7. COUNCIL OPERATIONS PORTAL (/dashboard) — 5 Stakeholder Workspaces
function openExecutiveReport(tix, apps) {
  const done = tix.filter(t => t.status === "Resolved").length;
  const rate = tix.length ? Math.round((done / tix.length) * 100) : 0;
  const w = window.open("", "_blank", "width=820,height=860");
  if (!w) return;
  w.document.write(`<!doctype html><html><head><title>Oshodi-Isolo Performance Brief</title><style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#131313;padding:36px;max-width:740px;margin:0 auto;line-height:1.55}
    .head{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f4531;padding-bottom:14px;margin-bottom:22px}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}
    .box{border:1px solid #e5e7eb;border-radius:8px;padding:14px}
    .box span{display:block;font-size:11px;text-transform:uppercase;color:#666}
    .box strong{font-size:22px;color:#0f4531}
    table{width:100%;border-collapse:collapse;font-size:13px;margin-top:14px}
    th,td{text-align:left;padding:9px 10px;border-bottom:1px solid #e5e7eb}
    th{background:#f9fafb;font-size:11px;text-transform:uppercase;color:#555}
    @media print{.noprint{display:none}}
  </style></head><body>
    <div class="head">
      <div><strong style="font-size:18px;color:#0f4531;">Oshodi-Isolo Local Government</strong><div style="font-size:12.5px;color:#555;">Digital Governance &amp; Service Delivery — Auto-Generated Performance Brief</div></div>
      <div style="font-size:12px;color:#555;">Generated: ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</div>
    </div>
    <div class="grid">
      <div class="box"><span>Total Tickets</span><strong>${tix.length}</strong></div>
      <div class="box"><span>Resolved Rate</span><strong>${rate}%</strong></div>
      <div class="box"><span>Pre-Applications</span><strong>${apps.length}</strong></div>
      <div class="box"><span>Reconciled Notices</span><strong>318</strong></div>
    </div>
    <h3 style="margin:22px 0 6px;">Verified Interventions &amp; Active Queue</h3>
    <table><thead><tr><th>Ticket</th><th>Issue</th><th>Ward</th><th>Department</th><th>Status</th></tr></thead><tbody>
      ${tix.map(t => `<tr><td><strong>${t.id}</strong></td><td>${t.type}</td><td>${t.ward}</td><td>${t.dept}</td><td>${t.status}</td></tr>`).join("")}
    </tbody></table>
    <p class="noprint" style="margin-top:22px;"><button onclick="window.print()" style="background:#0f4531;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:600;cursor:pointer;">Print / Save Executive Brief (PDF)</button></p>
  </body></html>`);
  w.document.close();
}

function renderDashboard(root) {
  const ROLES = [
    { id: "chairman", label: "Executive Chairman", sub: "Tenure scorecard & press room" },
    { id: "councillor", label: "Ward Councillors", sub: "Ward needs & resolved impact" },
    { id: "department", label: "Department Heads", sub: "Work queues & approvals" },
    { id: "revenue", label: "Revenue Department", sub: "Reconciliation & Lagos Portal" },
    { id: "contractor", label: "Contractors", sub: "Work orders & payment milestones" }
  ];

  const WORK_ORDERS = [
    { wo: "WO-2026-084", title: "Omilade Street Culvert & Interlocking Paving", ward: "Mafoluku", contractor: "Alimosho-Oshodi Civil Works Ltd", dept: "Works & Infrastructure", progress: 100, payment: "Verified — Payment Cleared" },
    { wo: "WO-2026-091", title: "Shogunle Solar Streetlight Maintenance (120 Poles)", ward: "Shogunle", contractor: "Lagos BrightGrid Energy", dept: "Works & Infrastructure", progress: 100, payment: "Verified — Payment Cleared" },
    { wo: "WO-2027-014", title: "Old Ewu Road Drainage Desilting & Cover Slabs", ward: "Mafoluku", contractor: "Eko Drainage & Sanitation Partners", dept: "Environmental Health", progress: 65, payment: "Milestone 2 Under Review" },
    { wo: "WO-2027-019", title: "Bolade Market Access Resurfacing Lot 1", ward: "Oshodi / Bolade", contractor: "Oshodi Infrastructure Consortium", dept: "Works & Infrastructure", progress: 45, payment: "Milestone 1 Verified" }
  ];

  let activeRole = "chairman";
  let wardFilter = "all";
  let deptFilter = "all";

  root.innerHTML = shell(
    "Council Operations Portal",
    "Role-based workspaces for the Executive Chairman, Ward Councillors, Department Heads, Revenue Department, and Contractors — built to recognize verified service delivery and preserve institutional authority.",
    `
      <div class="osh-role-strip" id="opRoles">
        ${ROLES.map(r => `
          <button type="button" data-role="${r.id}" class="osh-service-tab ${r.id === activeRole ? "active" : ""}">
            <strong>${r.label}</strong>
            <span>${r.sub}</span>
          </button>
        `).join("")}
      </div>

      <div id="opBody"></div>
    `,
    { img: "/assets/oshodi-day-poster.jpg", crumb: "Digital Governance & Operations", meta: [{ label: "Governance Model", value: "Co-Owned Departmental Workflows" }, { label: "Audit Safeguard", value: "Non-Deletable Action Logs" }, { label: "Revenue Sync", value: "Lagos State Revenue Portal" }] }
  );

  function renderWorkspace() {
    const tix = getStore("oshodi_tickets", SEED_TICKETS);
    const apps = getStore("oshodi_applications", SEED_APPS);
    const done = tix.filter(t => t.status === "Resolved").length;
    const escalated = tix.filter(t => t.escalated && t.status !== "Resolved").length;
    const rate = tix.length ? Math.round((done / tix.length) * 100) : 0;
    const body = root.querySelector("#opBody");

    if (activeRole === "chairman") {
      const counts = {};
      tix.forEach(t => { counts[t.type] = (counts[t.type] || 0) + 1; });
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const maxV = Math.max(1, ...entries.map(e => e[1]));
      body.innerHTML = `
        <div class="osh-metrics">
          <div class="osh-metric"><span>Verified Citizen Tickets</span><strong>${tix.length}</strong></div>
          <div class="osh-metric"><span>Verified Resolution Rate</span><strong>${rate}%</strong></div>
          <div class="osh-metric"><span>Online Pre-Applications</span><strong>${apps.length}</strong></div>
          <div class="osh-metric"><span>Escalations Pending Review</span><strong>${escalated}</strong></div>
        </div>
        <div class="osh-grid-2" style="margin-bottom:28px;">
          <div class="osh-card">
            <div class="osh-meta-row" style="margin-bottom:14px;">
              <h3 style="margin:0;">Service Demand by Category</h3>
              <button type="button" id="btnExecBrief" class="osh-btn osh-btn-primary" style="padding:7px 13px;font-size:12.5px;">${ICONS.download} Export Performance Brief</button>
            </div>
            ${entries.map(([lbl, cnt]) => `
              <div style="margin-bottom:12px;">
                <div class="osh-meta-row" style="margin-bottom:5px;"><span>${lbl}</span><strong>${cnt}</strong></div>
                <div class="osh-bar"><span style="width:${Math.round((cnt / maxV) * 100)}%"></span></div>
              </div>
            `).join("")}
          </div>
          <div class="osh-card">
            <h3>Executive Press Room &amp; Assets</h3>
            <p class="osh-muted" style="margin:4px 0 12px;">Verified institutional materials for media, journalists, and official briefings.</p>
            <div class="osh-stack" style="gap:10px;">
              <div class="osh-meta-row" style="padding:8px 0;border-bottom:1px solid var(--border);"><span>Official Oshodi-Isolo Crest (SVG)</span><a href="/assets/oshodi-lga-logo.svg" download class="osh-link">${ICONS.download} Download</a></div>
              <div class="osh-meta-row" style="padding:8px 0;border-bottom:1px solid var(--border);"><span>Chairman Official Portrait</span><a href="/assets/officials/chairman.jpg" download class="osh-link">${ICONS.download} Download</a></div>
              <div class="osh-meta-row" style="padding:8px 0;"><span>Official Newsroom &amp; Releases</span><a href="/news/all/1" class="osh-link">Open Newsroom ${ICONS.arrow}</a></div>
            </div>
          </div>
        </div>
        <div class="osh-section-head">
          <h2>Recent Online Pre-Applications</h2>
          <a href="/lga-id" class="osh-btn osh-btn-outline">Open Citizen Services</a>
        </div>
        <div class="osh-table-wrap">
          <table class="osh-table">
            <thead><tr><th>Ref</th><th>Service</th><th>Applicant</th><th>Ward</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>${apps.map(a => `<tr><td><strong>${a.id}</strong></td><td>${a.service}</td><td>${a.name}</td><td>${a.ward}</td><td class="osh-muted">${a.date}</td><td><span class="osh-tag">${a.status}</span></td></tr>`).join("")}</tbody>
          </table>
        </div>`;
      body.querySelector("#btnExecBrief").addEventListener("click", () => openExecutiveReport(tix, apps));
    }

    if (activeRole === "councillor") {
      const wards = ["all", "Mafoluku", "Oshodi / Bolade", "Shogunle", "Orile Oshodi", "Ewutuntun", "Isolo", "Okota"];
      const filtered = tix.filter(t => wardFilter === "all" || t.ward.toLowerCase().includes(wardFilter.toLowerCase()));
      const resolvedW = filtered.filter(t => t.status === "Resolved").length;
      body.innerHTML = `
        <div class="osh-toolbar">
          <select id="wSel" class="osh-input">
            ${wards.map(w => `<option value="${w}" ${wardFilter === w ? "selected" : ""}>${w === "all" ? "All Wards (Councillor Overview)" : "Ward: " + w}</option>`).join("")}
          </select>
          <span class="osh-muted" style="margin-left:auto;">Demonstrate verified interventions resolved in your ward</span>
        </div>
        <div class="osh-metrics">
          <div class="osh-metric"><span>Ward Cases Logged</span><strong>${filtered.length}</strong></div>
          <div class="osh-metric"><span>Verified Resolved</span><strong>${resolvedW}</strong></div>
          <div class="osh-metric"><span>Active / In Progress</span><strong>${filtered.length - resolvedW}</strong></div>
          <div class="osh-metric"><span>Constituent Visibility</span><strong>Public Scorecard</strong></div>
        </div>
        <div class="osh-grid-2">
          ${filtered.map(t => `
            <div class="osh-card">
              <div class="osh-meta-row"><span class="osh-tag">${t.ward}</span><span class="osh-status ${t.status === "Resolved" ? "done" : "ongoing"}">${t.status}</span></div>
              <h3 style="margin-top:8px;">${t.type}</h3>
              <p class="osh-muted">${t.street}</p>
              <div class="osh-card-foot"><span>${t.id} &middot; ${t.dept}</span><span>${t.date}</span></div>
            </div>
          `).join("") || `<div class="osh-card"><p class="osh-muted">No tickets logged for this ward yet.</p></div>`}
        </div>`;
      body.querySelector("#wSel").addEventListener("change", e => { wardFilter = e.target.value; renderWorkspace(); });
    }

    if (activeRole === "department") {
      const depts = ["all", "Works & Infrastructure", "Environmental Health", "Revenue & Commerce"];
      const filtered = tix.map((t, idx) => ({ ...t, _idx: idx })).filter(t => deptFilter === "all" || t.dept === deptFilter);
      body.innerHTML = `
        <div class="osh-toolbar">
          <select id="dSel" class="osh-input">
            ${depts.map(d => `<option value="${d}" ${deptFilter === d ? "selected" : ""}>${d === "all" ? "All Departments" : d}</option>`).join("")}
          </select>
          <span class="osh-tag" style="margin-left:auto;">${ICONS.check} Demo preview — production enforces authenticated role permissions &amp; append-only database audit logs</span>
        </div>
        <div class="osh-table-wrap">
          <table class="osh-table">
            <thead><tr><th>Ticket</th><th>Issue &amp; Location</th><th>Department</th><th>Assigned Team / Contractor</th><th>Official Status</th></tr></thead>
            <tbody>
              ${filtered.map(t => `
                <tr>
                  <td><strong>${t.id}</strong><div class="osh-muted" style="font-size:12px;">${t.date}</div></td>
                  <td><strong>${t.type}</strong><div class="osh-muted" style="font-size:12.5px;">${t.ward} — ${t.street}</div></td>
                  <td class="osh-muted">${t.dept}</td>
                  <td>
                    <select class="osh-input op-assign" data-i="${t._idx}" style="height:36px;font-size:13px;">
                      ${["Unassigned", "Works Rapid Team A", "Eko Drainage Partners", "BrightGrid Solar Unit", "Revenue Compliance Desk"].map(a => `<option ${(t.assignee || "Unassigned") === a ? "selected" : ""}>${a}</option>`).join("")}
                    </select>
                  </td>
                  <td>
                    <select class="osh-input op-status" data-i="${t._idx}" style="height:36px;font-size:13px;">
                      ${["Logged — Routed", "Scheduled", "Team Dispatched", "Escalated — Council Manager", "Resolved"].map(s => `<option ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}
                    </select>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>`;
      body.querySelector("#dSel").addEventListener("change", e => { deptFilter = e.target.value; renderWorkspace(); });
      body.querySelectorAll(".op-status").forEach(sel => sel.addEventListener("change", async () => {
        const list = getStore("oshodi_tickets", SEED_TICKETS);
        const t = list[Number(sel.dataset.i)];
        const prev = t.status;
        const nextStatus = sel.value;
        sel.disabled = true;
        try {
          const r = await fetch("/api/v2/oshodi/submissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "ticket", id: t.id, status: nextStatus }) });
          if (!r.ok) throw new Error("HTTP " + r.status);
          const j = await r.json();
          t.status = j?.data?.status || nextStatus;
          if (t.status === "Resolved") { t.escalated = false; t.resolvedAt = j?.data?.resolvedAt || new Date().toISOString(); }
          saveStore("oshodi_tickets", list);
          renderWorkspace();
        } catch {
          sel.value = prev;
          sel.disabled = false;
          const existingErr = body.querySelector("#opErr");
          if (existingErr) existingErr.remove();
          body.insertAdjacentHTML("afterbegin", `<div id="opErr" class="osh-notice err" style="margin-bottom:16px;"><div class="osh-notice-title">${ICONS.alert} Status Update Failed</div><p class="osh-muted" style="margin-top:4px;">Could not save status change for <strong>${t.id}</strong> to the server. Status remains <strong>${prev}</strong>.</p></div>`);
        }
      }));
      body.querySelectorAll(".op-assign").forEach(sel => sel.addEventListener("change", async () => {
        const list = getStore("oshodi_tickets", SEED_TICKETS);
        const t = list[Number(sel.dataset.i)];
        const prev = t.assignee || "Unassigned";
        const nextAssignee = sel.value;
        sel.disabled = true;
        try {
          const r = await fetch("/api/v2/oshodi/submissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "ticket", id: t.id, assignee: nextAssignee }) });
          if (!r.ok) throw new Error("HTTP " + r.status);
          t.assignee = nextAssignee;
          saveStore("oshodi_tickets", list);
          sel.disabled = false;
        } catch {
          sel.value = prev;
          sel.disabled = false;
          const existingErr = body.querySelector("#opErr");
          if (existingErr) existingErr.remove();
          body.insertAdjacentHTML("afterbegin", `<div id="opErr" class="osh-notice err" style="margin-bottom:16px;"><div class="osh-notice-title">${ICONS.alert} Assignment Failed</div><p class="osh-muted" style="margin-top:4px;">Could not assign <strong>${t.id}</strong> on the server. Assignment remains <strong>${prev}</strong>.</p></div>`);
        }
      }));
    }

    if (activeRole === "revenue") {
      body.innerHTML = `
        <div class="osh-metrics">
          <div class="osh-metric"><span>Weekly Notice Verifications</span><strong>318</strong></div>
          <div class="osh-metric"><span>Reconciled Digital Receipts</span><strong>94%</strong></div>
          <div class="osh-metric"><span>Approved Fee Categories</span><strong>8</strong></div>
          <div class="osh-metric"><span>Collection Rail</span><strong>Lagos State Portal</strong></div>
        </div>
        <div class="osh-grid-2">
          <div class="osh-card">
            <span class="osh-tag">Authorized Infrastructure</span>
            <h3 style="margin-top:10px;">Lagos State Revenue Portal Reconciliation</h3>
            <p class="osh-muted">Rather than building a competing collection channel, Oshodi-Isolo's Revenue Department reconciles permits, demand notices, and market levies alongside Lagos State's official revenue gateway.</p>
            <div class="osh-row-actions">
              <a href="https://revenue.lagosstate.gov.ng/" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-primary">Open revenue.lagosstate.gov.ng ${ICONS.arrow}</a>
              <a href="/verify" class="osh-btn osh-btn-outline">Public Fee Schedule</a>
            </div>
          </div>
          <div class="osh-card">
            <span class="osh-tag">90-Day Pilot Rollout</span>
            <h3 style="margin-top:10px;">Phased Financial Integration</h3>
            <ul class="osh-checklist">
              <li>${ICONS.check} <span><strong>Phase 1 (Days 1–30):</strong> Ward finder, online bookings, Tech Hub &amp; public fee schedule</span></li>
              <li>${ICONS.check} <span><strong>Phase 2 (Days 31–60):</strong> QR notice verification &amp; departmental service queues</span></li>
              <li>${ICONS.check} <span><strong>Phase 3 (Days 61–90):</strong> Automated receipt reconciliation with authorized state rails</span></li>
            </ul>
          </div>
        </div>`;
    }

    if (activeRole === "contractor") {
      body.innerHTML = `
        <div class="osh-assist-bar">
          <span>${ICONS.check} Clear work orders, timestamped milestone verification, and predictable payment clearance for authorized council contractors.</span>
        </div>
        <div class="osh-table-wrap">
          <table class="osh-table">
            <thead><tr><th>Work Order</th><th>Project &amp; Ward</th><th>Contractor</th><th>Progress</th><th>Payment Status</th></tr></thead>
            <tbody>
              ${WORK_ORDERS.map(w => `
                <tr>
                  <td><strong>${w.wo}</strong></td>
                  <td><strong>${w.title}</strong><div class="osh-muted" style="font-size:12.5px;">${w.ward} &middot; ${w.dept}</div></td>
                  <td class="osh-muted">${w.contractor}</td>
                  <td style="min-width:130px;"><div style="font-size:12.5px;font-weight:600;">${w.progress}%</div><div class="osh-bar"><span style="width:${w.progress}%"></span></div></td>
                  <td><span class="osh-status ${w.progress === 100 ? "done" : "ongoing"}">${w.payment}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>`;
    }
  }

  root.querySelectorAll("#opRoles button").forEach(btn => btn.addEventListener("click", () => {
    activeRole = btn.dataset.role;
    root.querySelectorAll("#opRoles button").forEach(b => b.classList.toggle("active", b.dataset.role === activeRole));
    renderWorkspace();
  }));

  renderWorkspace();
  Promise.all([
    fetch("/api/v2/oshodi/submissions?type=tickets").then(r => r.ok ? r.json() : null).catch(() => null),
    fetch("/api/v2/oshodi/submissions?type=apps").then(r => r.ok ? r.json() : null).catch(() => null)
  ]).then(([tRes, aRes]) => {
    let changed = false;
    if (tRes?.data?.length) {
      const local = getStore("oshodi_tickets", SEED_TICKETS);
      const map = new Map(local.map(x => [x.id, x]));
      tRes.data.forEach(x => map.set(x.id, { ...(map.get(x.id) || {}), ...x }));
      saveStore("oshodi_tickets", Array.from(map.values()));
      changed = true;
    }
    if (aRes?.data?.length) {
      const local = getStore("oshodi_applications", SEED_APPS);
      const map = new Map(local.map(x => [x.id, x]));
      aRes.data.forEach(x => map.set(x.id, { ...(map.get(x.id) || {}), ...x }));
      saveStore("oshodi_applications", Array.from(map.values()));
      changed = true;
    }
    if (changed) renderWorkspace();
  });
}

export function mountOshodiModule(page, container) {
  if (!container) return;
  window.scrollTo(0, 0);
  const map = {
    projects: renderProjects,
    verify: renderVerify,
    "ward-finder": renderWardFinder,
    report: renderReport,
    apply: renderApply,
    "lga-id": r => renderServicePage(r, "lgid"),
    "marriage-registry": r => renderServicePage(r, "marriage"),
    "shop-permit": r => renderServicePage(r, "shop"),
    "tech-hub": r => renderServicePage(r, "techhub"),
    phc: renderPhc,
    dashboard: renderDashboard
  };
  (map[page] || renderProjects)(container);
}
