import * as DATA from "./_data.js";

// === OSHODI SUBMISSIONS STORE ===
const LIVE_SUBMISSIONS = {
  apps: [
    { id: "APP-2027-3011", service: "Local Government Identification Certificate", name: "Tunde Balogun", ward: "Mafoluku", date: "2026-12-28", slot: "09:00 AM – 10:30 AM", status: "Slot Confirmed", docs: ["NIN_Slip.pdf"] },
    { id: "APP-2027-3019", service: "Oshodi Tech Hub (Cohort 1) & Student Bursaries", name: "Chidinma Okafor", ward: "Okota", date: "2026-12-29", slot: "11:00 AM – 01:00 PM", status: "Shortlisted", docs: ["School_ID.jpg"] },
    { id: "APP-2027-3024", service: "Statutory Marriage Registry Booking", name: "Segun & Funke Adebayo", ward: "Oshodi / Bolade", date: "2027-01-08", slot: "09:00 AM – 10:30 AM", status: "Notice Active", docs: ["Age_Declaration.pdf"] }
  ],
  tickets: [
    { id: "OSH-2027-1402", type: "Faulty Solar Streetlight", ward: "Shogunle", street: "Post Office Bus Stop, Agege Motor Rd", dept: "Works & Infrastructure", status: "Resolved", date: "22 Dec 2026" },
    { id: "OSH-2027-1418", type: "Blocked Drainage / Gutter", ward: "Mafoluku", street: "Old Ewu Road by Makinde", dept: "Environmental Health", status: "Team Dispatched", date: "24 Dec 2026" },
    { id: "OSH-2027-1425", type: "Uncollected Refuse Heap", ward: "Orile Oshodi", street: "Oja-Oke Market Entrance", dept: "Environmental Health", status: "Scheduled", date: "25 Dec 2026" }
  ]
};

let CACHE = null;

function getStore() {
  if (CACHE) return CACHE;

  const {
    mdas_all,
    executives_all,
    category_all,
    services_all,
    forms_all,
    ai_suggestions,
    news_all,
    events_all,
    gallery_all,
    mda_directories,
    mda_events,
    mda_gallery,
    mda_forms,
  } = DATA;

  const news_by_id = new Map();
  for (const n of news_all.data || []) if (n._id) news_by_id.set(n._id, n);

  const exec_by_id = new Map();
  for (const e of executives_all.data || []) if (e._id) exec_by_id.set(e._id, e);

  const dir_by_lower = new Map();
  for (const [k, v] of Object.entries(mda_directories)) dir_by_lower.set(k.toLowerCase(), v);

  const ev_by_lower = new Map();
  const events_by_id = new Map();
  for (const ev of events_all.data || []) if (ev._id) events_by_id.set(ev._id, ev);
  for (const [k, v] of Object.entries(mda_events)) {
    ev_by_lower.set(k.toLowerCase(), v);
    for (const ev of v?.data || []) if (ev._id) events_by_id.set(ev._id, ev);
  }

  const gal_by_lower = new Map();
  const gallery_by_id = new Map();
  for (const [k, v] of Object.entries(mda_gallery)) {
    gal_by_lower.set(k.toLowerCase(), v);
    for (const g of v?.data || []) if (g._id) gallery_by_id.set(g._id, g);
  }

  const frm_by_lower = new Map();
  for (const [k, v] of Object.entries(mda_forms)) frm_by_lower.set(k.toLowerCase(), v);

  const cat_by_norm = new Map();
  for (const c of category_all.data || []) {
    if (c.name) cat_by_norm.set(c.name.trim().toLowerCase(), c);
    if (c.formattedName) cat_by_norm.set(c.formattedName.trim().toLowerCase(), c);
  }

  CACHE = {
    mdas_all,
    executives_all,
    category_all,
    services_all,
    forms_all,
    ai_suggestions,
    news_all,
    events_all,
    gallery_all,
    news_by_id,
    exec_by_id,
    dir_by_lower,
    ev_by_lower,
    events_by_id,
    gal_by_lower,
    gallery_by_id,
    frm_by_lower,
    cat_by_norm,
  };
  return CACHE;
}

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const rawPath = req.query.__path || "";
  const sub = "/" + String(Array.isArray(rawPath) ? rawPath.join("/") : rawPath).replace(/^\/+|\/+$/g, "");

  if (sub === "/oshodi/submissions") {
    const q = req.query || {};
    const VALID_TICKET_STATUSES = new Set([
      "Logged — Routed",
      "Scheduled",
      "Team Dispatched",
      "Escalated — Council Manager",
      "Resolved"
    ]);
    const isValidPhone = v => {
      const s = String(v || "").trim();
      if (!s || /[a-zA-Z]/.test(s)) return false;
      const digits = s.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 14;
    };

    if (req.method === "POST") {
      let body = {};
      try {
        body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      } catch {
        return res.status(400).json({ status: "error", message: "Invalid JSON payload" });
      }
      const kind = body.kind === "ticket" ? "tickets" : "apps";
      const prefix = kind === "tickets" ? "OSH" : "APP";

      const VALID_SLOTS = new Set(["09:00 AM – 10:30 AM", "11:00 AM – 01:00 PM", "02:00 PM – 03:30 PM"]);
      const HOLIDAYS = new Set(["2026-12-25", "2026-12-26", "2027-01-01"]);

      if (kind === "apps") {
        if (!String(body.name || "").trim() || !String(body.service || "").trim() || !String(body.date || "").trim()) {
          return res.status(400).json({ status: "error", message: "Missing required application fields (name, service, date)." });
        }
        if (!isValidPhone(body.phone)) {
          return res.status(400).json({ status: "error", message: "Invalid phone number format. Enter 10–14 digits (e.g. 0803 000 0000)." });
        }
        const dateStr = String(body.date).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          return res.status(400).json({ status: "error", message: "Invalid date format. Use YYYY-MM-DD." });
        }
        const [yy, mm, dd] = dateStr.split("-").map(Number);
        const dt = new Date(Date.UTC(yy, mm - 1, dd));
        if (dt.getUTCFullYear() !== yy || dt.getUTCMonth() !== mm - 1 || dt.getUTCDate() !== dd) {
          return res.status(400).json({ status: "error", message: "Invalid calendar date." });
        }
        const dow = dt.getUTCDay();
        if (dow === 0 || dow === 6 || HOLIDAYS.has(dateStr)) {
          return res.status(400).json({ status: "error", message: "Secretariat is open Monday–Friday (excluding public holidays). Select a weekday." });
        }
        const slotStr = String(body.slot || "").trim();
        if (!VALID_SLOTS.has(slotStr)) {
          return res.status(400).json({ status: "error", message: "Invalid time slot selected." });
        }
        const slotCount = LIVE_SUBMISSIONS.apps.filter(a => a.service === body.service && a.date === dateStr && a.slot === slotStr).length;
        if (slotCount >= 10) {
          return res.status(409).json({ status: "error", message: "Selected time slot is full. Please choose another slot or date." });
        }
        const dupSlot = LIVE_SUBMISSIONS.apps.find(a =>
          String(a.name || "").trim().toLowerCase() === String(body.name).trim().toLowerCase() &&
          String(a.service || "").trim().toLowerCase() === String(body.service).trim().toLowerCase() &&
          String(a.date || "").trim() === String(body.date).trim() &&
          String(a.slot || "").trim() === String(body.slot || "").trim()
        );
        if (dupSlot) {
          return res.status(409).json({ status: "error", message: `Duplicate booking detected (${dupSlot.id}) for this applicant, date, and time slot.` });
        }
      } else {
        if (!String(body.type || "").trim() || !String(body.ward || "").trim() || !String(body.street || "").trim()) {
          return res.status(400).json({ status: "error", message: "Missing required report fields (type, ward, street)." });
        }
        if (body.phone && !isValidPhone(body.phone)) {
          return res.status(400).json({ status: "error", message: "Invalid phone number format." });
        }
      }

      const id = String(body.id || `${prefix}-2027-${Math.floor(1000 + Math.random() * 9000)}`).trim().toUpperCase();
      if (LIVE_SUBMISSIONS[kind].some(x => x.id.toUpperCase() === id)) {
        return res.status(409).json({ status: "error", message: `Duplicate reference ID: ${id}` });
      }

      const status = kind === "tickets" ? (body.status || "Logged — Routed") : (body.status || "Slot Confirmed");
      if (kind === "tickets" && !VALID_TICKET_STATUSES.has(status)) {
        return res.status(400).json({ status: "error", message: `Invalid ticket status: ${status}` });
      }

      const maskedPhone = body.phone ? String(body.phone).replace(/\D/g, "").replace(/^(\d{4})\d+(\d{3})$/, "$1***$2") : null;
      const record = {
        ...body,
        id,
        status,
        phone: maskedPhone,
        demo: true,
        createdAt: new Date().toISOString(),
        audit: [{ at: new Date().toISOString(), action: "created", status }]
      };
      delete record.kind;
      LIVE_SUBMISSIONS[kind].unshift(record);
      if (LIVE_SUBMISSIONS[kind].length > 200) LIVE_SUBMISSIONS[kind].length = 200;
      return res.status(201).json({ status: "ok", mode: "concept-demo-memory", data: record });
    }

    if (req.method === "PATCH") {
      let body = {};
      try {
        body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      } catch {
        return res.status(400).json({ status: "error", message: "Invalid JSON payload" });
      }
      const kind = body.kind === "app" ? "apps" : "tickets";
      const id = String(body.id || "").trim().toUpperCase();
      const target = LIVE_SUBMISSIONS[kind].find(x => x.id.toUpperCase() === id);
      if (!target) return res.status(404).json({ status: "error", message: "Record not found" });

      if (body.status !== undefined) {
        if (kind === "tickets" && !VALID_TICKET_STATUSES.has(body.status)) {
          return res.status(400).json({ status: "error", message: `Invalid ticket status: ${body.status}` });
        }
        target.status = body.status;
        if (body.status === "Resolved") {
          target.escalated = false;
          target.resolvedAt = new Date().toISOString();
        }
      }
      if (body.assignee !== undefined) target.assignee = String(body.assignee).trim();
      if (body.escalated === true && target.status !== "Resolved") {
        target.escalated = true;
        target.escalationNote = body.escalationNote || "Escalated for supervisory review";
      }
      target.audit = target.audit || [];
      target.audit.push({ at: new Date().toISOString(), action: "updated", status: target.status, assignee: target.assignee || null });
      return res.status(200).json({ status: "ok", mode: "concept-demo-memory", data: target });
    }

    const kind = q.type === "tickets" ? "tickets" : "apps";
    const id = String(q.id || "").trim().toUpperCase();
    if (id) {
      const hit = LIVE_SUBMISSIONS[kind].find(x => x.id.toUpperCase() === id) || null;
      return res.status(hit ? 200 : 404).json({ status: hit ? "ok" : "not_found", mode: "concept-demo-memory", data: hit });
    }
    return res.status(200).json({ status: "ok", mode: "concept-demo-memory", data: LIVE_SUBMISSIONS[kind] });
  }

  if (req.method === "POST") {
    if (sub === "/logger/add") return res.status(200).json({ status: "ok" });
    if (sub === "/subscribers/subscribe") {
      return res.status(200).json({ status: "ok", message: "Subscribed to Oshodi-Isolo LGA updates" });
    }
    return res.status(200).json({ status: "ok", message: "Request received" });
  }

  const s = getStore();

  if (sub === "/mdas/all") return res.status(200).json(s.mdas_all);
  if (sub === "/executives/get/all") return res.status(200).json(s.executives_all);
  if (sub === "/category/all") return res.status(200).json(s.category_all);
  if (sub === "/services/all") return res.status(200).json(s.services_all);
  if (sub === "/forms/all") return res.status(200).json(s.forms_all);
  if (sub === "/ai/suggestions") return res.status(200).json(s.ai_suggestions);

  if (sub.startsWith("/executives/view/")) {
    const eid = decodeURIComponent(sub.slice("/executives/view/".length));
    return res.status(200).json({ status: "ok", message: "ok", data: s.exec_by_id.get(eid) || null });
  }
  if (sub.startsWith("/executives/get/")) {
    const q = decodeURIComponent(sub.slice("/executives/get/".length)).trim().toLowerCase();
    const matches = (s.executives_all.data || []).filter(
      (e) => (e.fullname || "").toLowerCase().includes(q) || (e.position || "").toLowerCase().includes(q)
    );
    return res.status(200).json({ status: "ok", message: "ok", data: matches });
  }

  if (sub.startsWith("/category/name/")) {
    const q = decodeURIComponent(sub.slice("/category/name/".length)).trim().toLowerCase();
    const c = s.cat_by_norm.get(q);
    return res.status(200).json({ status: "ok", message: "ok", data: c ? [c] : [] });
  }

  if (sub.startsWith("/services/get/category/")) {
    const q = decodeURIComponent(sub.slice("/services/get/category/".length)).trim().toLowerCase();
    const catObj = s.cat_by_norm.get(q);
    const targets = new Set([q]);
    if (catObj?.name) targets.add(catObj.name.trim().toLowerCase());
    if (catObj?.formattedName) targets.add(catObj.formattedName.trim().toLowerCase());
    const matches = (s.services_all.data || []).filter((sv) =>
      (sv.categories || []).some((c) => targets.has(String(c).trim().toLowerCase()))
    );
    return res.status(200).json({ status: "ok", message: "ok", data: matches, count: matches.length });
  }

  if (sub.startsWith("/directory/")) {
    const slug = decodeURIComponent(sub.slice("/directory/".length)).trim().toLowerCase();
    return res.status(200).json(s.dir_by_lower.get(slug) || []);
  }

  if (sub.startsWith("/news/view/")) {
    const nid = decodeURIComponent(sub.slice("/news/view/".length));
    return res.status(200).json({ status: "ok", message: "ok", data: s.news_by_id.get(nid) || null });
  }
  if (sub.startsWith("/news/get/all/")) {
    const rest = sub.slice("/news/get/all/".length).split("/");
    const articles = s.news_all.data || [];
    if (rest.length >= 2) {
      const topic = decodeURIComponent(rest[0]).trim().toLowerCase();
      const page = Math.max(0, Number.parseInt(rest[1], 10) || 0);
      const filtered =
        topic && topic !== "all"
          ? articles.filter(
              (a) =>
                (a.categories || []).some((c) => String(c).trim().toLowerCase() === topic) ||
                String(a.mda || "").trim().toLowerCase() === topic ||
                String(a.targetMDA || "").trim().toLowerCase().includes(topic)
            )
          : articles;
      const perPage = 20;
      const chunk = filtered.slice(page * perPage, (page + 1) * perPage);
      return res.status(200).json({ status: "ok", message: "ok", data: chunk, length: filtered.length });
    } else {
      const mda = decodeURIComponent(rest[0]).trim().toLowerCase();
      const filtered = articles.filter(
        (a) =>
          mda === "all" ||
          String(a.mda || "").trim().toLowerCase() === mda ||
          String(a.targetMDA || "").trim().toLowerCase().includes(mda)
      );
      return res.status(200).json({ status: "ok", message: "ok", data: filtered.slice(0, 50), length: filtered.length });
    }
  }

  if (sub.startsWith("/events/view/")) {
    const eid = decodeURIComponent(sub.slice("/events/view/".length));
    return res.status(200).json({ status: "ok", message: "ok", data: s.events_by_id.get(eid) || null });
  }
  if (sub.startsWith("/events/get/all/")) {
    const rest = sub.slice("/events/get/all/".length).split("/");
    if (rest.length >= 2) {
      const topic = decodeURIComponent(rest[0]).trim().toLowerCase();
      const page = Math.max(0, Number.parseInt(rest[1], 10) || 0);
      let events = s.events_all.data || [];
      if (topic && topic !== "all") {
        events = events.filter(
          (e) =>
            String(e.category || "").toLowerCase().includes(topic) ||
            String(e.mda || "").toLowerCase() === topic
        );
      }
      const perPage = 20;
      return res.status(200).json({
        status: "ok",
        message: "ok",
        data: events.slice(page * perPage, (page + 1) * perPage),
        length: events.length,
      });
    } else {
      const mda = decodeURIComponent(rest[0]).trim().toLowerCase();
      return res.status(200).json(s.ev_by_lower.get(mda) || s.events_all);
    }
  }

  if (sub.startsWith("/gallery/view/")) {
    const gid = decodeURIComponent(sub.slice("/gallery/view/".length));
    return res.status(200).json({ status: "ok", message: "ok", data: s.gallery_by_id.get(gid) || null });
  }
  if (sub.startsWith("/gallery/get/all/")) {
    const mda = decodeURIComponent(sub.slice("/gallery/get/all/".length)).trim().toLowerCase();
    return res.status(200).json(s.gal_by_lower.get(mda) || s.gallery_all);
  }

  if (sub.startsWith("/forms/mda/")) {
    const mda = decodeURIComponent(sub.slice("/forms/mda/".length)).trim().toLowerCase();
    return res.status(200).json(s.frm_by_lower.get(mda) || { status: "ok", message: "ok", data: [] });
  }

  return res.status(200).json({ status: "ok", data: [] });
}
