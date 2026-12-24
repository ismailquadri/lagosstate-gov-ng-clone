#!/usr/bin/env python3
"""
Overhaul the Oshodi-Isolo Local Government portal:
  1. Wire dual Light/Dark animated Oshodi SVGs (oshodi-day-animated.svg & oshodi-night-animated.svg)
  2. Overhaul Hero copy, AI Command Bar, Quick-Prompt Chips, and 5-metric Live Stats Strip
  3. Overhaul the 6-card Primary Service Showcase Grid (Dst) with custom CTAs
  4. Overhaul the "Browse all Services & Topics" directory (category_all.json) for all of Oshodi-Isolo LGA
  5. Overhaul Light & Dark mode contrast CSS for crisp readability and seamless hero integration
"""
import json
import re
from pathlib import Path

ROOT = Path("/home/antigravity/lagosstate-clone")
SITE = ROOT / "site"
API = SITE / "api_data"


def update_js():
    js_path = SITE / "assets/index-B73jjjB-.js"
    js = js_path.read_text(encoding="utf-8")

    # 1. Switch xst() to use dedicated Light & Dark Oshodi SVGs
    old_xst = (
        'a.jsx("img",{className:"lasg__oshodi__svg",src:"/assets/oshodi-lagos-animated.svg",'
        'alt:"Oshodi Transport Interchange and Station, Lagos"})'
    )
    new_xst = (
        'a.jsx("img",{className:"lasg__oshodi__svg",src:e?"/assets/oshodi-night-animated.svg":"/assets/oshodi-day-animated.svg",'
        'alt:"Oshodi Transport Interchange and Oshodi Station, Oshodi-Isolo LGA"})'
    )
    if old_xst in js:
        js = js.replace(old_xst, new_xst, 1)
        print("Updated xst() to switch between oshodi-day-animated.svg and oshodi-night-animated.svg")

    # 2. Hero sub-caption, AI bar label, and Live Stats Strip
    replacements = [
        (
            '"Your guide to Oshodi-Isolo Local Government services, departments and leaders."',
            '"Your guide to Oshodi-Isolo Local Government services, projects, and empowerment."',
        ),
        (
            'children:"Narrow to MDA"',
            'children:"Narrow to Ward / Dept"',
        ),
        # Live Stats Strip (5 clean high-impact Oshodi-Isolo LGA metrics)
        ('children:"Est. Population"}),a.jsx("p",{children:"1.1mn+"})', 'children:"Wards Covered"}),a.jsx("p",{children:"11 Wards"})'),
        ('children:"Constituent Wards"}),a.jsx("p",{children:"11 Wards"})', 'children:"Issues Resolved"}),a.jsx("p",{children:"1,400+"})'),
        ('children:"Land Area"}),a.jsx("p",{children:"45 sq km"})', 'children:"Youths Trained"}),a.jsx("p",{children:"2,500+"})'),
        ('children:"Daily Commuters"}),a.jsx("p",{children:"400k+"})', 'children:"SMEs Digitized"}),a.jsx("p",{children:"850+"})'),
        # Render custom per-card CTA label (n.buttonText || "View Services") in Feature Grid
        (
            'children:["View Services",a.jsx(Oe,{className:"text-green-200"})]',
            'children:[n.buttonText||"View Services",a.jsx(Oe,{className:"text-green-200"})]',
        ),
        # Feature Grid Section Subtitle
        (
            '"Access everything you need from payments and permits to registrations and public services on a unified digital platform designed to be faster, simpler, and secure."',
            '"Report infrastructure issues, apply for Tech Hub cohorts, support local SMEs, and track council projects across all 11 wards of Oshodi-Isolo Local Government."',
        ),
    ]

    for old, new in replacements:
        if old in js:
            js = js.replace(old, new)
            print("Replaced:", old[:65])

    # 3. Overhaul Dst (6-Card Feature Grid) for Oshodi-Isolo LGA
    new_dst = (
        'Dst=['
        '{id:"roads",title:"Roads, Drainage & Streetlights",'
        'description:"Report broken roads, spoiled streetlights, and blocked drains, and track ward repairs across Oshodi-Isolo in real time.",'
        'image:"/media/68c355546ec460d7.jpg",attr:"Oshodi-Isolo Works & Infrastructure",'
        'href:"/services/environment",buttonText:"Report Issue",delay:.1},'
        '{id:"techhub",title:"Youth Tech Hub & Skills",'
        'description:"Apply for free cohorts in Software Dev, UX Design, Cybersecurity, AI automation, and UNDP vocational training.",'
        'image:"/media/35a0e6e6cb59af58.jpg",attr:"Oshodi-Isolo Youth Tech Hub",'
        'href:"/services/science_technology",buttonText:"View Cohorts",delay:.2},'
        '{id:"smes",title:"Oshodi-Isolo SME & Trader Support",'
        'description:"Digital storefronts, Oshodi & Isolo market directory, trade permits, and free cyber-safety audits for verified local shops.",'
        'image:"/media/e43c345be57a6fd6.jpg",attr:"Oshodi-Isolo SME & Market Directory",'
        'href:"/services/business_trade_commerce",buttonText:"Explore SMEs",delay:.3},'
        '{id:"education",title:"Education, Bursaries & Grants",'
        'description:"Scholarships, free school bus rides, WAEC/JAMB support, and public primary school renovation updates across all 11 wards.",'
        'image:"/media/78b834d3dcfcff51.jpg",attr:"Oshodi-Isolo Education Services",'
        'href:"/services/education",buttonText:"View Services",delay:.4},'
        '{id:"security",title:"Security & Rapid Response",'
        'description:"Community watch contacts, 24/7 emergency numbers, ward security desks, and local safety alerts for residents and traders.",'
        'image:"/media/cd106b1ca26f2b84.jpg",attr:"Oshodi-Isolo Security & Rapid Response",'
        'href:"/services/complaints_feedback",buttonText:"View Contacts",delay:.5},'
        '{id:"projects",title:"Council Project Tracker",'
        'description:"Live completion progress, before/after infrastructure updates, and ward-by-ward 2027 budget transparency logs.",'
        'image:"/media/4965b00f0e49536a.jpg",attr:"Oshodi-Isolo Project Tracker",'
        'href:"/services/projects_construction",buttonText:"Track Projects",delay:.6}'
        '];function Pst'
    )
    js_new, n = re.subn(r'Dst=\[.*?\];function Pst', new_dst, js, count=1, flags=re.S)
    assert n == 1, "Failed to replace Dst array!"
    js = js_new
    print("Replaced 6-card Feature Grid (Dst) with Oshodi-Isolo LGA showcase cards!")

    js_path.write_text(js, encoding="utf-8")


def update_api_data():
    # 1. Quick-Prompt Chips (ai_suggestions.json)
    ai_sugg = {
        "status": "ok",
        "suggestions": [
            "Report a spoiled streetlight",
            "Make a complaint or report",
            "Track a council project",
            "Apply for Oshodi-Isolo Tech Hub",
            "Find SME & trader support",
            "Check bursary & grant dates",
            "Locate Primary Health Centres",
            "Apply for Birth or Marriage Certificate",
            "Pay shop, market & trade permits",
            "Contact Bolade Secretariat",
        ],
    }
    (API / "ai_suggestions.json").write_text(json.dumps(ai_sugg, indent=2, ensure_ascii=False), encoding="utf-8")

    # 2. "Browse all Services & Topics" Directory Grid (category_all.json)
    categories = [
        {
            "_id": "oshodi-cat-01",
            "name": "Complaints & Feedback",
            "formattedName": "complaints_feedback",
            "short": "Submit ward issues with photo proof and track your ticket ID (OSH-2027-XXXX).",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-02",
            "name": "Projects & Construction",
            "formattedName": "projects_construction",
            "short": "Ward-by-ward road, drainage, and infrastructure progress and commissioning dates.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-03",
            "name": "Science & Technology",
            "formattedName": "science_technology",
            "short": "Oshodi-Isolo Tech Hub workspace bookings, coding tracks & AI clinics.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-04",
            "name": "Business, Trade & Commerce",
            "formattedName": "business_trade_commerce",
            "short": "Oshodi & Isolo market zone directory, permits & WhatsApp click-to-chat storefronts.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-05",
            "name": "Education",
            "formattedName": "education",
            "short": "Council bursaries, free school bus rides, library upgrades, and student support.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-06",
            "name": "Health Services",
            "formattedName": "health",
            "short": "Primary Health Centre schedules in Bolade, Mafoluku, Shogunle, Isolo & free medical outreaches.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-07",
            "name": "Environment",
            "formattedName": "environment",
            "short": "Drainage clearing schedules, refuse reporting, spoiled streetlights & sanitation alerts.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-08",
            "name": "Events & Town Halls",
            "formattedName": "events_townhalls",
            "short": "Upcoming community meetings, 2027 budget stakeholder forums & live RSVP.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-09",
            "name": "Civil Registration & Permits",
            "formattedName": "identitymanagement",
            "short": "Birth, death, and statutory marriage certificates at Bolade Secretariat.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
        {
            "_id": "oshodi-cat-10",
            "name": "FAQs & Enquiries",
            "formattedName": "faqs_enquiries",
            "short": "Direct answers on Bolade Secretariat office hours, ward contacts, and programmes.",
            "icon": "/assets/oshodi-lga-logo.svg",
        },
    ]
    (API / "category_all.json").write_text(
        json.dumps({"status": "ok", "message": "ok", "data": categories}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    # 3. Ensure services_all.json covers every single one of those 10 categories cleanly!
    svcs_path = API / "services_all.json"
    svcs_data = json.loads(svcs_path.read_text(encoding="utf-8"))
    extra_svcs = [
        {
            "_id": "oshodi-svc-09",
            "name": "Report Spoiled Streetlight, Pothole or Blocked Drain (Ticket OSH-2027)",
            "short": "Log an infrastructure issue in any of Oshodi-Isolo's 11 wards with photo proof and track real-time repair status.",
            "categories": ["Complaints & Feedback", "Environment", "Projects & Construction"],
            "url": "/contact",
            "mda": "Works & Infrastructure Department",
        },
        {
            "_id": "oshodi-svc-10",
            "name": "Oshodi-Isolo Tech Hub — Coding, UX, Cybersecurity & AI Cohorts",
            "short": "Apply for free youth tech training cohorts, reserve co-working desks, or join weekly AI clinics.",
            "categories": ["Science & Technology", "Education"],
            "url": "/contact",
            "mda": "Public Affairs, Media & ICT Unit",
        },
        {
            "_id": "oshodi-svc-11",
            "name": "Oshodi-Isolo Ward-by-Ward 2027 Project Tracker",
            "short": "Inspect active road, school, PHC, and drainage capital projects with completion milestones across all 11 wards.",
            "categories": ["Projects & Construction"],
            "url": "/news",
            "mda": "Budget, Planning, Research & Statistics Department",
        },
        {
            "_id": "oshodi-svc-12",
            "name": "SME Digital Storefront & Free Cyber-Safety Audit",
            "short": "Get verified in the Oshodi & Isolo trader directory with a WhatsApp click-to-chat storefront and cyber-safety check.",
            "categories": ["Business, Trade & Commerce", "Science & Technology"],
            "url": "/contact",
            "mda": "Revenue, Markets & Permits Unit",
        },
        {
            "_id": "oshodi-svc-13",
            "name": "Stakeholder Town Halls & 2027 Budget Forum RSVP",
            "short": "View upcoming community meetings, ward town halls, and RSVP to attend at Bolade Secretariat.",
            "categories": ["Events & Town Halls"],
            "url": "/events",
            "mda": "Administration & Human Resources Department",
        },
        {
            "_id": "oshodi-svc-14",
            "name": "Bolade Secretariat Office Hours, Ward Contacts & FAQs",
            "short": "Find office hours (Mon–Fri, 8:00 AM–4:00 PM), phone lines (+234-1-493-1800), and ward liaison contacts.",
            "categories": ["FAQs & Enquiries"],
            "url": "/contact",
            "mda": "Public Affairs, Media & ICT Unit",
        },
    ]
    existing_ids = {s.get("_id") for s in svcs_data.get("data", [])}
    merged = [s for s in extra_svcs if s["_id"] not in existing_ids] + svcs_data.get("data", [])
    svcs_path.write_text(
        json.dumps({"status": "ok", "message": "ok", "data": merged, "count": len(merged)}, ensure_ascii=False),
        encoding="utf-8",
    )
    print("Updated ai_suggestions.json, category_all.json, and services_all.json!")


def update_css_and_html():
    css_path = SITE / "assets/index-Mws4XaHg.css"
    css = css_path.read_text(encoding="utf-8")

    # Strip old override block if present
    marker = "/* OSHODI ANIMATED SVG OVERRIDE */"
    if marker in css:
        css = css[:css.index(marker)].rstrip()

    override = """
/* OSHODI ANIMATED SVG OVERRIDE */
/* Seamless Hero & Dual Light/Dark Illustration */
.lasg__illustration{overflow:hidden !important}
.lasg__illustration .lasg__oshodi__svg{
  position:absolute;
  bottom:0;
  left:50%;
  transform:translateX(-50%);
  width:100%;
  min-width:1040px;
  height:auto;
  max-height:100%;
  object-fit:contain;
  object-position:bottom center;
  z-index:4;
  pointer-events:none;
  display:block;
}
/* Zero muddy filter in dark mode because oshodi-night-animated.svg is purpose-built */
.lasg__illustration.is-night .lasg__oshodi__svg{filter:none !important}

/* High-Contrast Light Mode Polish */
[data-theme="light"] .home > div:first-child{background:#f8fbf9 !important}
[data-theme="light"] .eko-hero-head h1{color:#0b241c !important}
[data-theme="light"] .eko-hero-head p{color:#2d4a40 !important}
[data-theme="light"] .budgetting{background:#ffffff !important;border-top:1px solid #dce8e2;border-bottom:1px solid #dce8e2}
[data-theme="light"] .budgetting .budget__card .tiny{color:#35594d !important;font-weight:700;letter-spacing:.08em}
[data-theme="light"] .budgetting .budget__card p{color:#0b241c !important;font-weight:800}
[data-theme="light"] .getStarted .textChange{color:#0b241c !important}
[data-theme="light"] .getStarted .pasty{color:#324d43 !important}
[data-theme="light"] .getStarted .grid > div{
  background:#ffffff !important;
  border:1px solid #d5e3dc !important;
  box-shadow:0 6px 24px rgba(11,36,28,.06);
  transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease;
}
[data-theme="light"] .getStarted .grid > div:hover{
  transform:translateY(-3px);
  border-color:#1c6b4a !important;
  box-shadow:0 12px 30px rgba(11,36,28,.11);
}
[data-theme="light"] .getStarted .grid > div h3{color:#0b241c !important}
[data-theme="light"] .getStarted .grid > div p{color:#344e44 !important}
[data-theme="light"] .getStarted .grid > div a{background:#0f4531 !important;color:#ffffff !important}
[data-theme="light"] .getStarted .grid > div a:hover{background:#165c42 !important}

/* High-Contrast Dark Mode Polish (matches oshodi-night-animated.svg #07131a night sky) */
[data-theme="dark"] .home > div:first-child,
[data-theme="dark"] .slider.dark{background:#07131a !important}
[data-theme="dark"] .eko-hero-head h1{color:#f2faf7 !important}
[data-theme="dark"] .eko-hero-head p{color:#b6d0c8 !important}
[data-theme="dark"] .budgetting.darkmode{background:#0b1b24 !important;border-top:1px solid #1b3644;border-bottom:1px solid #1b3644}
[data-theme="dark"] .budgetting.darkmode .budget__card .tiny{color:#8eb8ab !important;font-weight:700;letter-spacing:.08em}
[data-theme="dark"] .budgetting.darkmode .budget__card p{color:#f0faf6 !important;font-weight:800}
[data-theme="dark"] .getStarted .textChange{color:#f2faf7 !important}
[data-theme="dark"] .getStarted .pasty{color:#b6d0c8 !important}
[data-theme="dark"] .getStarted .grid > div{
  background:#0e202b !important;
  border:1px solid #203d4d !important;
  box-shadow:0 8px 26px rgba(0,0,0,.35);
}
[data-theme="dark"] .getStarted .grid > div:hover{border-color:#26a374 !important;transform:translateY(-3px)}
[data-theme="dark"] .getStarted .grid > div h3{color:#f2faf7 !important}
[data-theme="dark"] .getStarted .grid > div p{color:#b5cfc7 !important}
[data-theme="dark"] .getStarted .grid > div a{background:#157a55 !important;color:#ffffff !important}
[data-theme="dark"] .getStarted .grid > div a:hover{background:#1b9669 !important}
"""
    css_path.write_text(css + "\n" + override, encoding="utf-8")
    print("Updated site/assets/index-Mws4XaHg.css with high-contrast Light & Dark mode styles!")

    # Bump cache-buster to v=oshodi5 in site/index.html
    html_path = SITE / "index.html"
    html = html_path.read_text(encoding="utf-8")
    html = re.sub(r'\?v=oshodi\d+', '?v=oshodi5', html)
    html_path.write_text(html, encoding="utf-8")
    print("Bumped cache-buster to v=oshodi5 in site/index.html!")


if __name__ == "__main__":
    update_js()
    update_api_data()
    update_css_and_html()
    print("FULL OSHODI-ISOLO OVERHAUL COMPLETE!")
