import fs from "node:fs";
import path from "node:path";

const API_DIR = path.join(process.cwd(), "site", "api_data");

let CACHE = null;

function loadJson(filename, fallback) {
  try {
    const p = path.join(API_DIR, filename);
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

function getStore() {
  if (CACHE) return CACHE;

  const mdas_all = loadJson("mdas_all.json", { data: [], count: 0 });
  const executives_all = loadJson("executives_all.json", { status: "ok", message: "ok", data: [] });
  const category_all = loadJson("category_all.json", { status: "ok", message: "ok", data: [] });
  const services_all = loadJson("services_all.json", { status: "ok", message: "ok", data: [], count: 0 });
  const forms_all = loadJson("forms_all.json", { status: "ok", message: "ok", data: [] });
  const ai_suggestions = loadJson("ai_suggestions.json", { status: "ok", suggestions: [] });
  const news_all = loadJson("news_all.json", { status: "ok", length: 0, data: [] });
  const events_all = loadJson("events_all.json", { status: "ok", length: 0, data: [] });
  const gallery_all = loadJson("gallery_all.json", { status: "ok", message: "ok", data: [] });
  const mda_directories = loadJson("mda_directories.json", {});
  const mda_events = loadJson("mda_events.json", {});
  const mda_gallery = loadJson("mda_gallery.json", {});
  const mda_forms = loadJson("mda_forms.json", {});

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
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const rawPath = req.query.__path || "";
  const sub = "/" + String(Array.isArray(rawPath) ? rawPath.join("/") : rawPath).replace(/^\/+|\/+$/g, "");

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
