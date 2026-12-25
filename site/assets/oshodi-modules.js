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
        <div class="osh-media" data-state="after">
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
        const isBefore = box.classList.toggle("is-before");
        btn.textContent = isBefore ? "Showing Before" : "Before / After";
      });
    });
  }

  ["#pWard", "#pCat", "#pStatus"].forEach(id => root.querySelector(id).addEventListener("change", draw));
  draw();
}

// 2. ANTI-TOUTING NOTICE VERIFIER & OFFICIAL FEE TABLE (/verify)
function renderVerify(root) {
  const REGISTRY = {
    "OSH-REV-2026-4812": { type: "Shop & Trade Permit (Annual)", business: "Adebayo Fabrics, Bolade Market Stall B-14", ward: "Oshodi / Bolade", amount: "₦15,000", status: "Verified Official Notice — Paid", validUntil: "31 Dec 2027" },
    "OSH-MKT-2026-1094": { type: "Lock-Up Shop Signage & Radio/TV Permit", business: "Chinedu Auto Spares, Orile Oshodi", ward: "Orile Oshodi", amount: "₦25,000", status: "Verified Official Notice — Active", validUntil: "31 Dec 2027" },
    "OSH-MAR-2026-0731": { type: "Statutory Marriage Registry Receipt", business: "Bolade Secretariat Marriage Registry", ward: "Oshodi / Bolade", amount: "₦21,000", status: "Verified Official Receipt", validUntil: "Permanent" }
  };

  const FEES = [
    { name: "Local Government Identification Certificate (NYSC / Admission / Job)", dept: "Administration & Registry", fee: "₦2,500", time: "Same day", href: "/apply?tab=lgid", cta: "Pre-Apply" },
    { name: "Birth Registration (0–17 years)", dept: "Civil Registry / PHCs", fee: "Free", time: "Same day", href: "/phc", cta: "Find PHC" },
    { name: "Certified Birth / Death Attestation Extract", dept: "Civil Registry, Bolade", fee: "₦3,000", time: "24–48 hours", href: "/apply?tab=lgid", cta: "Book Slot" },
    { name: "Statutory Marriage Notice & Solemnization", dept: "Marriage Registry, Bolade", fee: "₦21,000", time: "21-day notice", href: "/apply?tab=marriage", cta: "Book Date" },
    { name: "Small Kiosk / Market Stall Annual Permit", dept: "Revenue & Markets Unit", fee: "₦10,000 / yr", time: "24 hours", href: "/apply?tab=shop", cta: "Apply" },
    { name: "Standard Lock-Up Shop Trade & Radio/TV Permit", dept: "Revenue & Markets Unit", fee: "₦15,000 – ₦25,000 / yr", time: "24–48 hours", href: "/apply?tab=shop", cta: "Apply" },
    { name: "Food Handler Medical Fitness Certificate", dept: "Environmental Health", fee: "₦5,000 / yr", time: "Same day", href: "/phc", cta: "Find PHC" },
    { name: "Oshodi-Isolo Youth Tech Hub (Software, AI, Cybersecurity)", dept: "ICT & Youth Unit", fee: "Free", time: "Cohort intake", href: "/apply?tab=techhub", cta: "Apply" }
  ];

  root.innerHTML = shell(
    "Verify a Council Notice & Official Fees",
    "Verify any Oshodi-Isolo Local Government demand notice or receipt before paying, and review the approved plain-English fee schedule.",
    `
      <div class="osh-card osh-narrow" style="margin-bottom:44px;">
        <h2>Demand Notice &amp; Receipt Verification</h2>
        <p class="osh-muted" style="margin-bottom:16px;">Enter the reference code printed on any demand notice or council receipt.</p>
        <form id="vForm" class="osh-inline-form">
          <input id="vInput" class="osh-input" type="text" placeholder="e.g. OSH-REV-2026-4812" required />
          <button type="submit" class="osh-btn osh-btn-primary">Verify Reference</button>
        </form>
        <div class="osh-samples">
          <span class="osh-muted">Sample references:</span>
          <button type="button" class="osh-text-btn" data-code="OSH-REV-2026-4812">OSH-REV-2026-4812</button>
          <button type="button" class="osh-text-btn" data-code="OSH-MKT-2026-1094">OSH-MKT-2026-1094</button>
          <button type="button" class="osh-text-btn" data-code="FAKE-9921-TOUT">FAKE-9921-TOUT</button>
        </div>
        <div id="vOut" class="osh-notice" style="display:none;"></div>
      </div>

      <div class="osh-section-head">
        <div>
          <h2>Official Fee Schedule (2026/2027)</h2>
          <p class="osh-muted">Payable strictly into official council revenue accounts — never cash to unauthorized middlemen.</p>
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
    { img: "/assets/tax_payments_lagosstate-CwyIHQwI.jpg", crumb: "Revenue & Anti-Touting", meta: [{ label: "Verification", value: "Instant Reference Check" }, { label: "Payment Rule", value: "Official Council Accounts Only" }, { label: "Support Desk", value: "+234 1 493 1800" }] }
  );

  function verify(code) {
    const clean = code.trim().toUpperCase();
    const out = root.querySelector("#vOut");
    const rec = REGISTRY[clean];
    out.style.display = "block";
    if (rec) {
      out.className = "osh-notice is-ok";
      out.innerHTML = `
        <div class="osh-notice-title">${ICONS.check} ${rec.status}</div>
        <div class="osh-kv">
          <span><strong>Reference:</strong> ${clean}</span>
          <span><strong>Permit:</strong> ${rec.type}</span>
          <span><strong>Issued To:</strong> ${rec.business} (${rec.ward})</span>
          <span><strong>Amount:</strong> ${rec.amount} &middot; <strong>Valid Until:</strong> ${rec.validUntil}</span>
        </div>`;
    } else {
      out.className = "osh-notice is-err";
      out.innerHTML = `
        <div class="osh-notice-title">${ICONS.alert} Unverified Notice — Do Not Pay Cash</div>
        <p class="osh-muted" style="margin-top:6px;">Reference <strong>${clean}</strong> does not exist in the Oshodi-Isolo Local Government Revenue Registry. Call +234 1 493 1800 or <a href="/report" class="osh-link">report a suspected fake notice</a>.</p>`;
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
    `).join("") || `<tr><td colspan="5" class="osh-muted">No matching fee found.</td></tr>`;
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
          <a href="/report" class="osh-btn osh-btn-primary">Report Issue</a>
          <a href="/apply" class="osh-btn osh-btn-outline">Pre-Apply</a>
        </div>
      </div>
    `).join("") || `<div class="osh-card"><p class="osh-muted">No matching street found. Call +234 1 493 1800 or use the WhatsApp Desk for assistance.</p></div>`;
  }
  root.querySelector("#sQuery").addEventListener("input", e => draw(e.target.value));
  draw("");
}

// 4. 30-SECOND STREET ISSUE REPORTER (/report)
function renderReport(root) {
  root.innerHTML = shell(
    "Report a Street Issue",
    "Report a faulty solar streetlight, blocked drainage, pothole, refuse heap, or unverified demand notice in 30 seconds and receive a trackable ticket ID.",
    `
      <div class="osh-split">
        <div class="osh-card">
          <h2>New Street Report</h2>
          <p class="osh-muted" style="margin-bottom:18px;">Routed directly to Works &amp; Infrastructure or Environmental Health.</p>
          <form id="rForm" class="osh-form">
            <div class="osh-grid-2">
              <div>
                <label class="osh-label" for="rType">Issue Type</label>
                <select id="rType" class="osh-input">
                  <option>Faulty Solar Streetlight</option>
                  <option>Blocked Drainage / Gutter</option>
                  <option>Pothole / Damaged Road</option>
                  <option>Uncollected Refuse Heap</option>
                  <option>Suspected Tout / Fake Demand Notice</option>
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
              <label class="osh-label" for="rPhone">Phone / WhatsApp for Status Updates</label>
              <input id="rPhone" class="osh-input" type="tel" placeholder="0803 000 0000" required />
            </div>
            <button type="submit" class="osh-btn osh-btn-primary">Submit Report &amp; Generate Ticket ${ICONS.arrow}</button>
          </form>
          <div id="rDone" class="osh-notice is-ok" style="display:none;"></div>
        </div>

        <div class="osh-stack">
          <div class="osh-card">
            <h3>Track Ticket Status</h3>
            <p class="osh-muted" style="margin:4px 0 12px;">Enter your <code>OSH-2027-XXXX</code> reference.</p>
            <form id="tForm" class="osh-inline-form">
              <input id="tIn" class="osh-input" type="text" placeholder="OSH-2027-1402" required />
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
    { img: "/assets/banner-report.jpg", crumb: "Citizen Reporting", meta: [{ label: "Submission Time", value: "Under 30 Seconds" }, { label: "Routing", value: "Works & Environmental Health" }, { label: "Tracking", value: "OSH-2027 Ticket ID" }] }
  );

  function renderRecent() {
    const list = getStore("oshodi_tickets", SEED_TICKETS).slice(0, 4);
    root.querySelector("#rRecent").innerHTML = list.map(t => `
      <div style="border-bottom:1px solid var(--border);padding-bottom:10px;">
        <div class="osh-meta-row"><strong>${t.id}</strong><span class="osh-tag">${t.status}</span></div>
        <div style="font-size:14px;font-weight:600;margin-top:3px;">${t.type} — ${t.ward}</div>
        <div class="osh-muted" style="font-size:12.5px;">${t.street}</div>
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

  root.querySelector("#rForm").addEventListener("submit", e => {
    e.preventDefault();
    const type = root.querySelector("#rType").value;
    const ward = root.querySelector("#rWard").value;
    const street = root.querySelector("#rStreet").value.trim();
    const id = makeId("OSH");
    const dept = (type.includes("Drainage") || type.includes("Refuse")) ? "Environmental Health" : (type.includes("Tout") ? "Revenue Compliance" : "Works & Infrastructure");
    const list = getStore("oshodi_tickets", SEED_TICKETS);
    list.unshift({ id, type, ward, street, dept, status: "Logged — Routed", date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) });
    saveStore("oshodi_tickets", list);
    renderRecent();

    const wa = encodeURIComponent(`FixOshodi Ticket ${id} | ${type} | ${ward} | ${street}`);
    const out = root.querySelector("#rDone");
    out.style.display = "block";
    out.innerHTML = `
      <div class="osh-notice-title">${ICONS.check} Ticket ${id} Logged</div>
      <p class="osh-muted" style="margin:6px 0 12px;">Routed to <strong>${dept}</strong> and synced to the Executive Dashboard.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="https://wa.me/23414931800?text=${wa}" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-primary">Send Copy via WhatsApp</a>
        <a href="/dashboard" class="osh-btn osh-btn-outline">View on Dashboard</a>
      </div>`;
    e.target.reset();
    root.querySelector("#rPreview").style.display = "none";
  });

  root.querySelector("#tForm").addEventListener("submit", e => {
    e.preventDefault();
    const q = root.querySelector("#tIn").value.trim().toUpperCase();
    const hit = getStore("oshodi_tickets", SEED_TICKETS).find(t => t.id.toUpperCase() === q);
    root.querySelector("#tOut").innerHTML = hit
      ? `<div class="osh-notice is-ok"><div class="osh-notice-title">${hit.id} &middot; ${hit.status}</div><div class="osh-muted" style="margin-top:4px;">${hit.type} (${hit.ward}) &middot; ${hit.dept}</div></div>`
      : `<div class="osh-notice is-err">Ticket <strong>${q}</strong> not found. Try OSH-2027-1402.</div>`;
  });

  renderRecent();
}

// 5. ONLINE PRE-APPLICATION HUB (/apply)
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

function renderApply(root) {
  const TABS = {
    lgid: {
      short: "LGA ID Certificate",
      title: "Local Government Identification Certificate",
      sub: "Pre-apply online for NYSC mobilization, university admissions, scholarships, and employment verification.",
      fee: "₦2,500",
      time: "Same-day collection · Room 12",
      location: "72 Oyetayo Street, Bolade",
      img: "/assets/oshodi-day-poster.jpg",
      crumb: "LGA Identification",
      dateLabel: "Preferred Collection Date (Mon–Fri)",
      uploadHint: "Upload NIN Slip, Passport Photo, or Utility Bill (JPG, PNG, PDF · max 5 MB)",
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
      short: "Marriage Registry",
      title: "Statutory Marriage Registry Booking",
      sub: "Reserve your statutory marriage notice and ceremony slot at the Oshodi-Isolo Local Government Marriage Registry.",
      fee: "₦21,000",
      time: "21-day statutory notice period",
      location: "Marriage Registry, Bolade Secretariat",
      img: "/assets/banner-report.jpg",
      crumb: "Marriage Registry",
      dateLabel: "Preferred Notice / Registry Date (Mon–Fri)",
      uploadHint: "Upload Birth Certificates / Age Declarations & IDs (JPG, PNG, PDF · max 5 MB)",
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
      short: "Shop & Kiosk Permit",
      title: "Shop, Kiosk & Signage Permit",
      sub: "Register or renew your business stall, lock-up shop, or signage permit directly with a QR-verifiable council receipt.",
      fee: "₦10,000 – ₦25,000 / yr",
      time: "24 – 48 hours processing",
      location: "Revenue & Commerce Unit, Bolade",
      img: "/assets/banner-sme.jpg",
      crumb: "Business & SME Permits",
      dateLabel: "Preferred Verification Date (Mon–Fri)",
      uploadHint: "Upload Previous Receipt (if renewing) or Owner ID (JPG, PNG, PDF · max 5 MB)",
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
      short: "Oshodi Tech Hub & Bursaries",
      title: "Oshodi Tech Hub (Cohort 1) & Student Bursaries",
      sub: "Apply for free council-sponsored training in Software Development, UX Design, Cybersecurity & AI Automation, or WAEC/JAMB bursary support.",
      fee: "Free (Council Sponsored)",
      time: "Rolling Cohort Onboarding",
      location: "Bolade Tech Hub & Isolo Civic Centre",
      img: "/assets/banner-techhub.jpg",
      crumb: "Youth Tech Hub & Education",
      dateLabel: "Preferred Screening Date (Mon–Fri)",
      uploadHint: "Upload School ID, NIN, or Oshodi-Isolo Residency Proof (JPG, PNG, PDF · max 5 MB)",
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

  let cur = new URLSearchParams(window.location.search).get("tab") || "lgid";
  if (!TABS[cur]) cur = "lgid";
  const init = TABS[cur];
  let uploadedFiles = [];

  root.innerHTML = shell(
    init.title,
    init.sub,
    `
      <div class="osh-service-strip" id="aTabs">
        ${Object.entries(TABS).map(([k, v]) => `
          <button type="button" data-tab="${k}" class="osh-service-tab ${k === cur ? "active" : ""}">
            <strong>${v.short}</strong>
            <span>${v.fee}</span>
          </button>
        `).join("")}
      </div>

      <div class="osh-steps">
        <div class="osh-step"><span>01</span><div><strong>Pre-Apply &amp; Upload Docs</strong><p>Complete your details and attach supporting documents in under 2 minutes.</p></div></div>
        <div class="osh-step"><span>02</span><div><strong>Download Booking Slip</strong><p>Receive an instant <code>APP-2027-XXXX</code> reference slip &amp; WhatsApp copy.</p></div></div>
        <div class="osh-step"><span>03</span><div><strong>Fast-Track Verification</strong><p>Bring originals to 72 Oyetayo Street at your booked slot with zero queue delays.</p></div></div>
      </div>

      <div class="osh-assist-bar">
        <span>${ICONS.phone} Prefer to book by phone or need help in <strong>English, Yorùbá or Pidgin</strong>? Call <a href="tel:014931800" class="osh-link">01-493-1800</a> (Mon–Fri, 8 AM – 4 PM).</span>
      </div>

      <div class="osh-split">
        <div class="osh-card">
          <div class="osh-meta-row" style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--border);">
            <div>
              <h2 style="margin:0;font-size:19px;font-weight:700;">Applicant Details</h2>
              <span class="osh-muted" id="aTimeTag" style="font-size:13px;">${init.time} &middot; ${init.location}</span>
            </div>
            <span class="osh-tag" id="aFeeTag">Official Fee: ${init.fee}</span>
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
            <div id="aExtraSlot"></div>
            <div class="osh-grid-2">
              <div>
                <label class="osh-label" for="aDate" id="aDateLabel">${init.dateLabel}</label>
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
                ${ICONS.upload} <span id="aUploadHint">${init.uploadHint}</span>
                <input id="aFiles" type="file" accept=".jpg,.jpeg,.png,.pdf" multiple />
              </label>
              <div id="aFileList" class="osh-file-list"></div>
            </div>
            <label class="osh-consent">
              <input type="checkbox" required />
              <span>I consent to Oshodi-Isolo Local Government processing my details and uploaded documents in compliance with the Nigeria Data Protection Act (NDPA). <a href="/privacy" class="osh-link">Privacy Policy</a></span>
            </label>
            <button type="submit" id="aSubmitBtn" class="osh-btn osh-btn-primary">Submit Pre-Application &amp; Reserve Slot ${ICONS.arrow}</button>
          </form>
          <div id="aDone" class="osh-notice ok" style="display:none;"></div>
        </div>

        <div class="osh-stack">
          <div class="osh-card" id="aChecklist"></div>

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
            <h3>Secretariat Desk &amp; Help</h3>
            <p class="osh-muted" style="margin:4px 0 12px;">72 Oyetayo Street, Bolade, Oshodi · Mon – Fri, 8:00 AM – 4:00 PM.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a href="https://wa.me/23414931800?text=Hello%20Oshodi-Isolo%20Citizen%20Desk" target="_blank" rel="noopener noreferrer" class="osh-btn osh-btn-outline">WhatsApp Citizen Desk ${ICONS.arrow}</a>
              <a href="/verify" class="osh-link" style="align-self:center;">Official Fee Schedule ${ICONS.arrow}</a>
            </div>
          </div>
        </div>
      </div>
    `,
    {
      img: init.img,
      crumb: init.crumb,
      meta: [
        { label: "Official Fee", value: init.fee },
        { label: "Turnaround", value: init.time },
        { label: "Location", value: init.location }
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

  root.querySelector("#aFiles").addEventListener("change", e => {
    const incoming = Array.from(e.target.files || []);
    for (const f of incoming) {
      if (f.size > 5 * 1024 * 1024) continue;
      if (uploadedFiles.length < 3) uploadedFiles.push({ name: f.name, size: f.size });
    }
    e.target.value = "";
    renderFiles();
  });

  function drawTab(t) {
    cur = t;
    const cfg = TABS[t];
    root.querySelectorAll("#aTabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === t));
    const banner = root.querySelector("#oshBanner");
    if (banner) {
      banner.style.backgroundImage = `url('${cfg.img}')`;
      const crumbEl = root.querySelector("#oshBannerCrumb");
      if (crumbEl) crumbEl.textContent = cfg.crumb;
      root.querySelector("#oshBannerTitle").textContent = cfg.title;
      root.querySelector("#oshBannerSub").textContent = cfg.sub;
      root.querySelector("#oshBannerMeta").innerHTML = `<div class="osh-banner-meta">
        <div><span>Official Fee</span><strong>${cfg.fee}</strong></div>
        <div><span>Turnaround</span><strong>${cfg.time}</strong></div>
        <div><span>Location</span><strong>${cfg.location}</strong></div>
      </div>`;
    }
    root.querySelector("#aFeeTag").textContent = `Official Fee: ${cfg.fee}`;
    root.querySelector("#aTimeTag").textContent = `${cfg.time} · ${cfg.location}`;
    root.querySelector("#aDateLabel").textContent = cfg.dateLabel;
    root.querySelector("#aUploadHint").textContent = cfg.uploadHint;
    root.querySelector("#aExtraSlot").innerHTML = cfg.extraHtml;
    root.querySelector("#aChecklist").innerHTML = `
      <span class="osh-tag">Required Originals</span>
      <h3 style="margin-top:12px;">What to Bring for Verification</h3>
      <p class="osh-muted" style="margin:4px 0 14px;">${cfg.location} &middot; ${cfg.time}</p>
      <ul class="osh-checklist">${cfg.docs.map(d => `<li>${ICONS.check} <span>${d}</span></li>`).join("")}</ul>
    `;
    root.querySelector("#aDone").style.display = "none";
  }

  root.querySelectorAll("#aTabs button").forEach(b => b.addEventListener("click", () => {
    drawTab(b.dataset.tab);
    try { history.replaceState(null, "", `/apply?tab=${b.dataset.tab}`); } catch {}
  }));

  let lastRecord = null;

  root.querySelector("#aForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateDate()) { dateInput.focus(); return; }
    const cfg = TABS[cur];
    const btn = root.querySelector("#aSubmitBtn");
    btn.disabled = true;
    const name = root.querySelector("#aName").value.trim();
    const phone = root.querySelector("#aPhone").value.trim();
    const ward = root.querySelector("#aWard").value;
    const date = dateInput.value;
    const slot = root.querySelector("#aSlot").value;
    const docs = uploadedFiles.map(f => f.name);
    let ref = makeId("APP");

    const payload = { kind: "app", id: ref, service: cfg.title, fee: cfg.fee, location: cfg.location, name, phone, ward, date, slot, docs, status: "Slot Confirmed" };
    try {
      const resp = await fetch("/api/v2/oshodi/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const j = await resp.json();
        if (j?.data?.id) ref = j.data.id;
      }
    } catch {}

    const apps = getStore("oshodi_applications", SEED_APPS);
    apps.unshift({ id: ref, service: cfg.title, name, ward, date, slot, docs, status: "Slot Confirmed" });
    saveStore("oshodi_applications", apps);

    lastRecord = { ...payload, id: ref, checklist: cfg.docs };
    const waText = encodeURIComponent(`Oshodi-Isolo Booking Confirmed | Ref: ${ref} | Service: ${cfg.title} | Name: ${name} | Date: ${date} (${slot}) | Location: ${cfg.location}`);
    const out = root.querySelector("#aDone");
    out.style.display = "block";
    out.innerHTML = `
      <div class="osh-notice-title">${ICONS.check} Booking Confirmed — ${ref}</div>
      <p class="osh-muted" style="margin:6px 0 14px;">${name}, your slot for <strong>${cfg.title}</strong> is reserved for <strong>${date} (${slot})</strong> at ${cfg.location}. Save your booking slip below.</p>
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
    let hit = getStore("oshodi_applications", SEED_APPS).find(a => a.id.toUpperCase() === q);
    if (!hit) {
      try {
        const r = await fetch(`/api/v2/oshodi/submissions?type=apps&id=${encodeURIComponent(q)}`);
        if (r.ok) { const j = await r.json(); if (j?.data) hit = j.data; }
      } catch {}
    }
    root.querySelector("#aTrackOut").innerHTML = hit
      ? `<div class="osh-notice ok"><div class="osh-notice-title">${hit.id} &middot; ${hit.status}</div><div class="osh-muted" style="margin-top:4px;">${hit.name} — ${hit.service} (${hit.date}${hit.slot ? ", " + hit.slot : ""})</div></div>`
      : `<div class="osh-notice err">Reference <strong>${q}</strong> not found. Try APP-2027-3019.</div>`;
  });

  drawTab(cur);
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
    `).join("");
  }
  root.querySelector("#phcQ").addEventListener("input", e => draw(e.target.value));
  draw("");
}

// 7. EXECUTIVE DASHBOARD & PRESS ROOM (/dashboard)
function renderDashboard(root) {
  root.innerHTML = shell(
    "Executive Dashboard & Press Room",
    "Operational overview for the Executive Chairman and Council Manager — live citizen tickets, pre-applications, and downloadable official press assets.",
    `
      <div class="osh-metrics">
        <div class="osh-metric"><span>Live Citizen Tickets</span><strong id="dTix">0</strong></div>
        <div class="osh-metric"><span>Resolved Rate</span><strong id="dRes">0%</strong></div>
        <div class="osh-metric"><span>Pre-Applications</span><strong id="dApps">0</strong></div>
        <div class="osh-metric"><span>Weekly Notice Checks</span><strong>318</strong></div>
      </div>

      <div class="osh-grid-2" style="margin-bottom:36px;">
        <div class="osh-card">
          <h3>Top Reported Street Issues</h3>
          <div id="dBars" style="margin-top:16px;"></div>
        </div>
        <div class="osh-card">
          <h3>Executive Press Room</h3>
          <div class="osh-stack" style="margin-top:14px;gap:10px;">
            <div class="osh-meta-row" style="padding:10px 0;border-bottom:1px solid var(--border);"><span>Official Oshodi-Isolo Crest (SVG)</span><a href="/assets/oshodi-lga-logo.svg" download class="osh-link">${ICONS.download} Download</a></div>
            <div class="osh-meta-row" style="padding:10px 0;border-bottom:1px solid var(--border);"><span>Chairman Official Portrait</span><a href="/assets/officials/chairman.jpg" download class="osh-link">${ICONS.download} Download</a></div>
            <div class="osh-meta-row" style="padding:10px 0;"><span>Official Newsroom &amp; Press Releases</span><a href="/news/all/1" class="osh-link">Open Newsroom ${ICONS.arrow}</a></div>
          </div>
        </div>
      </div>

      <div class="osh-section-head">
        <h2>Live Street Issue Queue</h2>
        <a href="/report" class="osh-btn osh-btn-primary">Log Ticket ${ICONS.arrow}</a>
      </div>
      <div class="osh-table-wrap" style="margin-bottom:36px;">
        <table class="osh-table">
          <thead><tr><th>Ticket</th><th>Issue</th><th>Ward &amp; Location</th><th>Department</th><th>Status</th></tr></thead>
          <tbody id="dTixBody"></tbody>
        </table>
      </div>

      <div class="osh-section-head">
        <h2>Online Pre-Applications</h2>
        <a href="/apply" class="osh-btn osh-btn-outline">New Pre-Application</a>
      </div>
      <div class="osh-table-wrap">
        <table class="osh-table">
          <thead><tr><th>Ref</th><th>Service</th><th>Applicant</th><th>Ward</th><th>Date</th><th>Status</th></tr></thead>
          <tbody id="dAppsBody"></tbody>
        </table>
      </div>
    `,
    { img: "/assets/oshodi-day-poster.jpg", crumb: "Executive Governance", meta: [{ label: "Live Sync", value: "Citizen Tickets & Applications" }, { label: "Press Assets", value: "Official Crest & Portraits" }, { label: "Administration", value: "Oshodi-Isolo LGA Secretariat" }] }
  );

  function draw() {
    const tix = getStore("oshodi_tickets", SEED_TICKETS);
    const apps = getStore("oshodi_applications", SEED_APPS);
    const done = tix.filter(t => t.status === "Resolved").length;
    root.querySelector("#dTix").textContent = tix.length;
    root.querySelector("#dRes").textContent = tix.length ? Math.round((done / tix.length) * 100) + "%" : "0%";
    root.querySelector("#dApps").textContent = apps.length;

    const counts = {};
    tix.forEach(t => { counts[t.type] = (counts[t.type] || 0) + 1; });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxV = Math.max(1, ...entries.map(e => e[1]));
    root.querySelector("#dBars").innerHTML = entries.map(([lbl, cnt]) => `
      <div style="margin-bottom:12px;">
        <div class="osh-meta-row" style="margin-bottom:5px;"><span>${lbl}</span><strong>${cnt}</strong></div>
        <div class="osh-bar"><div style="width:${Math.round((cnt / maxV) * 100)}%"></div></div>
      </div>
    `).join("");

    root.querySelector("#dTixBody").innerHTML = tix.map((t, i) => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${t.type}</td>
        <td><strong>${t.ward}</strong><div class="osh-muted" style="font-size:12px;">${t.street}</div></td>
        <td class="osh-muted">${t.dept}</td>
        <td>
          <select class="osh-input osh-status" data-i="${i}" style="padding:6px 10px;font-size:13px;">
            ${["Logged — Routed", "Scheduled", "Team Dispatched", "Resolved"].map(s => `<option ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
      </tr>
    `).join("");

    root.querySelectorAll(".osh-status").forEach(sel => {
      sel.addEventListener("change", () => {
        const cur = getStore("oshodi_tickets", SEED_TICKETS);
        cur[Number(sel.dataset.i)].status = sel.value;
        saveStore("oshodi_tickets", cur);
        draw();
      });
    });

    root.querySelector("#dAppsBody").innerHTML = apps.map(a => `
      <tr><td><strong>${a.id}</strong></td><td>${a.service}</td><td>${a.name}</td><td>${a.ward}</td><td class="osh-muted">${a.date}</td><td><span class="osh-tag">${a.status}</span></td></tr>
    `).join("");
  }
  draw();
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
    phc: renderPhc,
    dashboard: renderDashboard
  };
  (map[page] || renderProjects)(container);
}
