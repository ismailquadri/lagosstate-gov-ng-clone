#!/usr/bin/env python3
"""
Generate pure, hand-crafted architectural vector SVGs of the Oshodi Transport
Interchange, Oshodi Red Line Rail Station, Cable-Stayed Pedestrian Skybridge,
Terminal 3, Elevated Flyover Ramp, and Lagos Two-Way Highway in BOTH:
  - Light Mode: site/assets/oshodi-day-animated.svg
  - Dark Mode:  site/assets/oshodi-night-animated.svg

100% transparent sky (zero bitmap/vtracer cutout artifacts), crisp at any zoom,
with all vehicles moving in their exact facing direction and physically accurate
wheel rotation (+ glowing headlights, taillights, windows, and streetlamps in dark mode).
"""
from pathlib import Path

OUT_DIR = Path("/home/antigravity/lagosstate-clone/site/assets")


def build_truss_spans(x_start, x_end, y_top, y_bot, step, stroke_col):
    """Build crisp Warren truss diagonal & vertical bars between x_start and x_end."""
    lines = []
    x = x_start
    toggle = False
    while x < x_end:
        nx = min(x + step, x_end)
        lines.append(f'<line x1="{x}" y1="{y_top}" x2="{x}" y2="{y_bot}" stroke="{stroke_col}" stroke-width="2.1"/>')
        if toggle:
            lines.append(f'<line x1="{x}" y1="{y_top}" x2="{nx}" y2="{y_bot}" stroke="{stroke_col}" stroke-width="1.9"/>')
        else:
            lines.append(f'<line x1="{x}" y1="{y_bot}" x2="{nx}" y2="{y_top}" stroke="{stroke_col}" stroke-width="1.9"/>')
        toggle = not toggle
        x = nx
    lines.append(f'<line x1="{x_end}" y1="{y_top}" x2="{x_end}" y2="{y_bot}" stroke="{stroke_col}" stroke-width="2.1"/>')
    return "\n        ".join(lines)


def build_tower_xbracing(x_left, x_right, y_top, y_bot, step, stroke_col):
    lines = []
    y = y_top
    while y < y_bot:
        ny = min(y + step, y_bot)
        lines.append(f'<line x1="{x_left}" y1="{y}" x2="{x_right}" y2="{ny}" stroke="{stroke_col}" stroke-width="2.2"/>')
        lines.append(f'<line x1="{x_right}" y1="{y}" x2="{x_left}" y2="{ny}" stroke="{stroke_col}" stroke-width="2.2"/>')
        lines.append(f'<line x1="{x_left}" y1="{ny}" x2="{x_right}" y2="{ny}" stroke="{stroke_col}" stroke-width="2"/>')
        y = ny
    return "\n        ".join(lines)


def build_palm(cx, base_y, scale, trunk_col, leaf_col, stroke_col):
    return f'''<g transform="translate({cx},{base_y}) scale({scale})">
      <path d="M-3,0 Q-5,-38 -1,-76 L4,-76 Q1,-38 3,0 Z" fill="{trunk_col}" stroke="{stroke_col}" stroke-width="1.2"/>
      <g transform="translate(1,-76)" fill="{leaf_col}" stroke="{stroke_col}" stroke-width="1.1" stroke-linejoin="round">
        <path d="M0,0 Q-22,-14 -36,4 Q-20,-3 0,2 Z"/>
        <path d="M0,0 Q-26,-2 -34,18 Q-18,6 0,2 Z"/>
        <path d="M0,0 Q-14,-24 -2,-34 Q-4,-16 0,0 Z"/>
        <path d="M0,0 Q18,-22 34,-8 Q18,-8 0,1 Z"/>
        <path d="M0,0 Q26,-6 36,14 Q18,4 0,2 Z"/>
        <path d="M0,0 Q12,-24 22,-28 Q12,-14 0,0 Z"/>
      </g>
    </g>'''


def build_curb_dashes(x0, x1, y, dark_col, light_col):
    rects = []
    x = x0
    alt = False
    while x < x1:
        w = min(22, x1 - x)
        col = light_col if alt else dark_col
        rects.append(f'<rect x="{x}" y="{y}" width="{w}" height="5" fill="{col}"/>')
        alt = not alt
        x += 22
    return "".join(rects)


def generate_svg(mode: str) -> str:
    is_night = (mode == "night")

    # Palette tailored for high contrast in Light vs Dark mode
    if not is_night:
        ink = "#243b42"
        steel = "#3f5b66"
        steel_light = "#6a8691"
        cable_col = "#5f7a85"
        concrete = "#e4e6de"
        concrete_shade = "#cfd3c9"
        sidewalk = "#d8d4c8"
        glass_bg = "#5b7d8a"
        glass_grid = "#2c4652"
        glass_frame = "#253c47"
        glass_lit = "#8cb1be"
        road_fill = "#566970"
        road_top = "#495b62"
        road_dash = "#edf2f4"
        curb_dark = "#2d3f47"
        curb_light = "#f4f7f8"
        palm_trunk = "#8c725a"
        palm_leaf = "#5f8c66"
        bush_fill = "#6d966c"
        sign_bg = "#eef0e9"
        sign_text = "#1c343d"
        station_badge = "#2d7db3"
        lamp_glow = ""
        window_glow_opacity = "0.28"
        vehicle_headlight_beam = False
        danfo_body = "#f4cb42"
        danfo_shade = "#dfae24"
        brt_blue = "#387eb8"
        brt_red = "#b94145"
        white_car = "#f0f4f6"
        red_car = "#cf4b47"
        silver_car = "#d8e1e6"
        ramp_car = "#9aa8b0"
        train_body = "#f3f5f6"
        train_win = "#495f6b"
    else:
        ink = "#0e1d26"
        steel = "#25404d"
        steel_light = "#3c5e6e"
        cable_col = "#4a7082"
        concrete = "#20333d"
        concrete_shade = "#16262e"
        sidewalk = "#1c2c34"
        glass_bg = "#132936"
        glass_grid = "#0b1a24"
        glass_frame = "#0d1f29"
        glass_lit = "#ffd778"
        road_fill = "#19262d"
        road_top = "#131e24"
        road_dash = "#89a3ad"
        curb_dark = "#0f191f"
        curb_light = "#607782"
        palm_trunk = "#3a3530"
        palm_leaf = "#1e4538"
        bush_fill = "#1b3d32"
        sign_bg = "#172b35"
        sign_text = "#e8f4f2"
        station_badge = "#4da8e0"
        window_glow_opacity = "0.85"
        vehicle_headlight_beam = True
        danfo_body = "#e3b932"
        danfo_shade = "#bd921c"
        brt_blue = "#2e6fa6"
        brt_red = "#a8383c"
        white_car = "#c9d6dc"
        red_car = "#bd413d"
        silver_car = "#a6b8c2"
        ramp_car = "#7e939e"
        train_body = "#c8d4da"
        train_win = "#ffe08a"

    # Terminal 3 curtain wall glass grid + glowing night windows
    t3_grid_lines = []
    for gx in range(1205, 1495, 14):
        t3_grid_lines.append(f'<line x1="{gx}" y1="215" x2="{gx}" y2="420" stroke="{glass_grid}" stroke-width="1"/>')
    for gy in range(225, 420, 14):
        t3_grid_lines.append(f'<line x1="1190" y1="{gy}" x2="1505" y2="{gy}" stroke="{glass_grid}" stroke-width="1"/>')
    t3_lit_panes = []
    if is_night:
        lit_coords = [
            (1220, 323), (1248, 323), (1262, 323), (1290, 323), (1332, 323), (1360, 323),
            (1234, 337), (1276, 337), (1318, 337), (1346, 337), (1374, 337),
            (1220, 379), (1248, 379), (1276, 379), (1304, 379), (1346, 379), (1374, 379),
            (1450, 267), (1464, 267), (1450, 281), (1464, 281), (1450, 295), (1464, 295),
            (1450, 309), (1464, 309), (1450, 337), (1464, 337),
        ]
        for lx, ly in lit_coords:
            t3_lit_panes.append(f'<rect x="{lx}" y="{ly}" width="12" height="12" fill="#ffd97d" opacity="0.72"/>')
        # Entrance lobby warm glow
        t3_lit_panes.append('<rect x="1312" y="388" width="62" height="32" fill="#ffdf8e" opacity="0.55"/>')

    # Night streetlamp light cones on flyover ramp
    ramp_lamp_cones = ""
    if is_night:
        ramp_lamp_cones = '''
      <g opacity="0.55">
        <polygon points="1596,277 1564,344 1628,344" fill="url(#lampCone)"/>
        <polygon points="1736,290 1704,358 1768,358" fill="url(#lampCone)"/>
        <polygon points="1872,302 1840,372 1904,372" fill="url(#lampCone)"/>
        <circle cx="1596" cy="278" r="4" fill="#fff0b3"/>
        <circle cx="1736" cy="291" r="4" fill="#fff0b3"/>
        <circle cx="1872" cy="303" r="4" fill="#fff0b3"/>
      </g>'''

    # Headlight beams & glowing taillights for dark mode vehicles
    hl_left = '<polygon points="1,24 -44,17 -44,33 1,27" fill="url(#beamLeft)"/>' if vehicle_headlight_beam else ''
    hl_right = '<polygon points="67,24 112,17 112,33 67,27" fill="url(#beamRight)"/>' if vehicle_headlight_beam else ''
    hl_bus_r = '<polygon points="144,29 205,21 205,39 144,33" fill="url(#beamRight)"/>' if vehicle_headlight_beam else ''
    hl_bus_l = '<polygon points="0,29 -62,21 -62,39 0,33" fill="url(#beamLeft)"/>' if vehicle_headlight_beam else ''
    hl_car_l = '<polygon points="1,13 -38,8 -38,20 1,15" fill="url(#beamLeft)"/>' if vehicle_headlight_beam else ''
    hl_car_r = '<polygon points="62,13 102,8 102,20 62,15" fill="url(#beamRight)"/>' if vehicle_headlight_beam else ''
    hl_ramp_l = '<polygon points="1,9 -30,5 -30,15 1,11" fill="url(#beamLeft)"/>' if vehicle_headlight_beam else ''
    hl_train_r = '<polygon points="268,21 335,14 335,30 268,26" fill="url(#beamRight)"/>' if vehicle_headlight_beam else ''

    # Skybridge truss & central tower
    left_truss = build_truss_spans(518, 832, 300, 326, 22, steel)
    right_truss = build_truss_spans(858, 1380, 300, 326, 22, steel)
    tower_bracing = build_tower_xbracing(832, 858, 108, 412, 22, steel)

    # Stay cables from tower (832..858, y=114..148) to bridge deck
    cables = []
    left_anchors = [542, 612, 682, 752]
    right_anchors = [938, 1008, 1078, 1148]
    for i, ax in enumerate(left_anchors):
        ty = 116 + i * 14
        cables.append(f'<line x1="832" y1="{ty}" x2="{ax}" y2="300" stroke="{cable_col}" stroke-width="1.7"/>')
    for i, ax in enumerate(right_anchors):
        ty = 116 + i * 14
        cables.append(f'<line x1="858" y1="{ty}" x2="{ax}" y2="300" stroke="{cable_col}" stroke-width="1.7"/>')
    cables_svg = "\n        ".join(cables)

    # Terminal 3 lower canopy zig-zag truss
    canopy_truss = build_truss_spans(1222, 1412, 355, 377, 19, steel_light)

    # Palms
    palms_svg = "\n    ".join([
        build_palm(1152, 415, 0.72, palm_trunk, palm_leaf, ink),
        build_palm(1816, 418, 0.85, palm_trunk, palm_leaf, ink),
        build_palm(1934, 418, 0.96, palm_trunk, palm_leaf, ink),
        build_palm(1968, 418, 0.72, palm_trunk, palm_leaf, ink),
    ])

    # Curbs (split around side-street T-junction at x=695..795)
    curbs_left = build_curb_dashes(0, 692, 428, curb_dark, curb_light)
    curbs_right = build_curb_dashes(798, 2000, 428, curb_dark, curb_light)

    # Station platform canopy glow in dark mode
    station_glow = '<rect x="0" y="366" width="325" height="36" fill="url(#stationGlow)" opacity="0.45"/>' if is_night else ''

    # Night stars/subtle bridge beacon
    tower_beacon = '<circle cx="845" cy="104" r="3.5" fill="#ff5c5c" class="beacon"/>' if is_night else ''

    # Side-street stationary vehicles (front-facing at T-junction x=716..782)
    t_junction_hl = '<ellipse cx="732" cy="422" rx="18" ry="6" fill="#ffec99" opacity="0.28"/><ellipse cx="769" cy="424" rx="13" ry="5" fill="#ffec99" opacity="0.25"/>' if is_night else ''

    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 471" width="2000" height="471" role="img" aria-label="Oshodi Transport Interchange and Oshodi Station ({mode} mode)">
  <defs>
    <clipPath id="scene-clip"><rect x="0" y="0" width="2000" height="471"/></clipPath>
    <clipPath id="train-clip"><rect x="0" y="367" width="326" height="36"/></clipPath>
    <clipPath id="ramp-clip"><rect x="1475" y="300" width="525" height="96"/></clipPath>
    <clipPath id="t3-glass-clip">
      <polygon points="1182,422 1196,282 1494,200 1546,200 1482,422"/>
    </clipPath>

    <linearGradient id="beamLeft" x1="1" y1="0.5" x2="0" y2="0.5">
      <stop offset="0%" stop-color="#fff0a6" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#fff0a6" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beamRight" x1="0" y1="0.5" x2="1" y2="0.5">
      <stop offset="0%" stop-color="#fff0a6" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#fff0a6" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="lampCone" x1="0.5" y1="0" x2="0.5" y2="1">
      <stop offset="0%" stop-color="#ffe799" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#ffe799" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="stationGlow" x1="0.5" y1="0" x2="0.5" y2="1">
      <stop offset="0%" stop-color="#ffe694" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#ffe694" stop-opacity="0"/>
    </linearGradient>

    <!-- Spinning Wheels (CCW for westbound RIGHT->LEFT, CW for eastbound LEFT->RIGHT) -->
    <g id="wheel-ccw">
      <circle cx="0" cy="0" r="6.2" fill="#212d33" stroke="#10181c" stroke-width="1"/>
      <circle cx="0" cy="0" r="3.3" fill="#9fb0b8"/>
      <g class="spin-ccw">
        <line x1="-3.1" y1="0" x2="3.1" y2="0" stroke="#212d33" stroke-width="1.1"/>
        <line x1="0" y1="-3.1" x2="0" y2="3.1" stroke="#212d33" stroke-width="1.1"/>
      </g>
      <circle cx="0" cy="0" r="1.2" fill="#212d33"/>
    </g>
    <g id="wheel-cw">
      <circle cx="0" cy="0" r="6.2" fill="#212d33" stroke="#10181c" stroke-width="1"/>
      <circle cx="0" cy="0" r="3.3" fill="#9fb0b8"/>
      <g class="spin-cw">
        <line x1="-3.1" y1="0" x2="3.1" y2="0" stroke="#212d33" stroke-width="1.1"/>
        <line x1="0" y1="-3.1" x2="0" y2="3.1" stroke="#212d33" stroke-width="1.1"/>
      </g>
      <circle cx="0" cy="0" r="1.2" fill="#212d33"/>
    </g>
    <g id="wheel-sm-ccw">
      <circle cx="0" cy="0" r="4.9" fill="#212d33" stroke="#10181c" stroke-width="0.9"/>
      <circle cx="0" cy="0" r="2.6" fill="#9fb0b8"/>
      <g class="spin-ccw">
        <line x1="-2.4" y1="0" x2="2.4" y2="0" stroke="#212d33" stroke-width="1"/>
        <line x1="0" y1="-2.4" x2="0" y2="2.4" stroke="#212d33" stroke-width="1"/>
      </g>
      <circle cx="0" cy="0" r="1" fill="#212d33"/>
    </g>
    <g id="wheel-sm-cw">
      <circle cx="0" cy="0" r="4.9" fill="#212d33" stroke="#10181c" stroke-width="0.9"/>
      <circle cx="0" cy="0" r="2.6" fill="#9fb0b8"/>
      <g class="spin-cw">
        <line x1="-2.4" y1="0" x2="2.4" y2="0" stroke="#212d33" stroke-width="1"/>
        <line x1="0" y1="-2.4" x2="0" y2="2.4" stroke="#212d33" stroke-width="1"/>
      </g>
      <circle cx="0" cy="0" r="1" fill="#212d33"/>
    </g>

    <!-- YELLOW DANFO facing LEFT (moves RIGHT -> LEFT) -->
    <g id="danfo-left">
      <ellipse cx="34" cy="36.5" rx="31" ry="2.2" fill="#0d171c" opacity="0.32"/>
      {hl_left}
      <g class="bob">
        <path d="M10,3 Q12,0 16,0 L62,0 Q66,0 67,4 L68,28 Q68,31 65,31 L5,31 Q1,31 1,27 L1,18 Q1,15 3,13 Z"
              fill="{danfo_body}" stroke="{ink}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M2,24 L67,24 L67,29 Q67,30.5 64.5,30.5 L5,30.5 Q2,30.5 2,28 Z" fill="{danfo_shade}"/>
        <rect x="2" y="17.5" width="65" height="2" fill="{ink}"/>
        <rect x="2" y="21" width="65" height="1.4" fill="{ink}"/>
        <path d="M12,4 L22,4 L22,14 L5,14 Z" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="25" y="4" width="17" height="10" rx="1.2" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="45" y="4" width="18" height="10" rx="1.2" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="1" y="22.5" width="3.5" height="4" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="65" y="22" width="3" height="4.5" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-ccw" x="16" y="31"/>
      <use href="#wheel-ccw" x="53" y="31"/>
    </g>

    <!-- YELLOW DANFO facing RIGHT (moves LEFT -> RIGHT) -->
    <g id="danfo-right">
      <ellipse cx="34" cy="36.5" rx="31" ry="2.2" fill="#0d171c" opacity="0.32"/>
      {hl_right}
      <g class="bob">
        <path d="M58,3 Q56,0 52,0 L6,0 Q2,0 1,4 L0,28 Q0,31 3,31 L63,31 Q67,31 67,27 L67,18 Q67,15 65,13 Z"
              fill="{danfo_body}" stroke="{ink}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M1,24 L66,24 L66,28 Q66,30.5 63,30.5 L3.5,30.5 Q1,30.5 1,29 Z" fill="{danfo_shade}"/>
        <rect x="1" y="17.5" width="65" height="2" fill="{ink}"/>
        <rect x="1" y="21" width="65" height="1.4" fill="{ink}"/>
        <path d="M56,4 L46,4 L46,14 L63,14 Z" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="26" y="4" width="17" height="10" rx="1.2" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="5" y="4" width="18" height="10" rx="1.2" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <rect x="63.5" y="22.5" width="3.5" height="4" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="0.2" y="22" width="3" height="4.5" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-cw" x="15" y="31"/>
      <use href="#wheel-cw" x="52" y="31"/>
    </g>

    <!-- BLUE BRT BUS facing RIGHT (moves LEFT -> RIGHT) -->
    <g id="brt-blue-right">
      <ellipse cx="72" cy="42.5" rx="68" ry="2.6" fill="#0d171c" opacity="0.35"/>
      {hl_bus_r}
      <g class="bob">
        <rect x="54" y="0" width="46" height="4" rx="1.8" fill="{brt_blue}" stroke="{ink}" stroke-width="1.1"/>
        <path d="M4,4 L134,4 Q140,4 142,10 L144,33 Q144,36 140,36 L4,36 Q1,36 1,33 L1,7 Q1,4 4,4 Z"
              fill="{brt_blue}" stroke="{ink}" stroke-width="1.3"/>
        <path d="M42,24 L138,24 L138,34 L48,34 Z" fill="#edf4f7"/>
        <path d="M22,23 L32,23 L48,34 L38,34 Z" fill="#d94e4e"/>
        <path d="M32,23 L38,23 L52,34 L48,34 Z" fill="#edf4f7"/>
        <rect x="6" y="8" width="118" height="13.5" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <g stroke="{ink}" stroke-width="1">
          <line x1="22" y1="8" x2="22" y2="21.5"/><line x1="38" y1="8" x2="38" y2="21.5"/>
          <line x1="68" y1="8" x2="68" y2="21.5"/><line x1="84" y1="8" x2="84" y2="21.5"/>
          <line x1="100" y1="8" x2="100" y2="21.5"/><line x1="114" y1="8" x2="114" y2="21.5"/>
        </g>
        <rect x="48" y="10" width="16" height="25" fill="#5e7682" stroke="{ink}" stroke-width="1"/>
        <line x1="56" y1="10" x2="56" y2="35" stroke="{ink}" stroke-width="1"/>
        <rect x="122" y="10" width="14" height="25" fill="#5e7682" stroke="{ink}" stroke-width="1"/>
        <line x1="129" y1="10" x2="129" y2="35" stroke="{ink}" stroke-width="1"/>
        <path d="M137,8 L141,8 L143,23 L137,23 Z" fill="#324754" stroke="{ink}" stroke-width="1"/>
        <path d="M140,7 L146,7 L146,12" fill="none" stroke="{ink}" stroke-width="1.4"/>
        <rect x="140.5" y="28" width="3.5" height="4.5" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="1" y="27" width="3" height="5" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-cw" x="34" y="36"/>
      <use href="#wheel-cw" x="108" y="36"/>
    </g>

    <!-- RED-TOP / BLUE-BOTTOM BRT BUS facing LEFT (moves RIGHT -> LEFT) -->
    <g id="brt-red-left">
      <ellipse cx="72" cy="42.5" rx="68" ry="2.6" fill="#0d171c" opacity="0.35"/>
      {hl_bus_l}
      <g class="bob">
        <rect x="42" y="0" width="46" height="4" rx="1.8" fill="{brt_red}" stroke="{ink}" stroke-width="1.1"/>
        <path d="M10,4 L140,4 Q143,4 143,7 L143,33 Q143,36 140,36 L4,36 Q0,36 0,33 L2,10 Q4,4 10,4 Z"
              fill="{brt_red}" stroke="{ink}" stroke-width="1.3"/>
        <path d="M2,23 L142,23 L142,35 Q142,35.5 139,35.5 L4,35.5 Q1,35.5 1,33 Z" fill="#edf4f7"/>
        <path d="M2,31 L108,31 Q124,28 142,23 L142,35.5 L2,35.5 Z" fill="{brt_blue}"/>
        <path d="M84,31 Q106,27 122,22 L128,22 Q112,28 92,31 Z" fill="{brt_red}"/>
        <rect x="16" y="8" width="121" height="13.5" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="1"/>
        <g stroke="{ink}" stroke-width="1">
          <line x1="32" y1="8" x2="32" y2="21.5"/><line x1="48" y1="8" x2="48" y2="21.5"/>
          <line x1="64" y1="8" x2="64" y2="21.5"/><line x1="80" y1="8" x2="80" y2="21.5"/>
          <line x1="96" y1="8" x2="96" y2="21.5"/><line x1="112" y1="8" x2="112" y2="21.5"/>
          <line x1="126" y1="8" x2="126" y2="21.5"/>
        </g>
        <path d="M3,8 L14,8 L14,22 L1,22 Z" fill="#324754" stroke="{ink}" stroke-width="1"/>
        <path d="M4,7 L-2,7 L-2,12" fill="none" stroke="{ink}" stroke-width="1.4"/>
        <rect x="0.5" y="28" width="3.5" height="4.5" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="140" y="26" width="3" height="5.5" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-ccw" x="34" y="36"/>
      <use href="#wheel-ccw" x="108" y="36"/>
    </g>

    <!-- WHITE SEDAN facing LEFT -->
    <g id="sedan-white-left">
      <ellipse cx="31" cy="22.5" rx="28" ry="2" fill="#0d171c" opacity="0.3"/>
      {hl_car_l}
      <g class="bob">
        <path d="M1,15 Q1,11 6,10 L17,8 L25,2 Q28,0.5 34,0.5 L45,0.5 Q50,0.5 54,6 L60,9 Q62,10 62,14 L62,17.5 Q62,19 59,19 L4,19 Q1,19 1,16 Z"
              fill="{white_car}" stroke="{ink}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M19,8 L26,2.5 L36,2.5 L36,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <path d="M38,2.5 L46,2.5 L51,8.5 L38,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <rect x="1.5" y="11.5" width="4" height="2.8" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="58" y="10.5" width="3.5" height="3.2" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-sm-ccw" x="13" y="18.5"/>
      <use href="#wheel-sm-ccw" x="49" y="18.5"/>
    </g>

    <!-- RED SEDAN facing LEFT -->
    <g id="sedan-red-left">
      <ellipse cx="31" cy="22.5" rx="28" ry="2" fill="#0d171c" opacity="0.3"/>
      {hl_car_l}
      <g class="bob">
        <path d="M1,15 Q1,11 6,10 L17,8 L25,2 Q28,0.5 34,0.5 L45,0.5 Q50,0.5 54,6 L60,9 Q62,10 62,14 L62,17.5 Q62,19 59,19 L4,19 Q1,19 1,16 Z"
              fill="{red_car}" stroke="{ink}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M19,8 L26,2.5 L36,2.5 L36,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <path d="M38,2.5 L46,2.5 L51,8.5 L38,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <rect x="1.5" y="11.5" width="4" height="2.8" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="58" y="10.5" width="3.5" height="3.2" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-sm-ccw" x="13" y="18.5"/>
      <use href="#wheel-sm-ccw" x="49" y="18.5"/>
    </g>

    <!-- SILVER SEDAN facing RIGHT -->
    <g id="sedan-silver-right">
      <ellipse cx="31" cy="22.5" rx="28" ry="2" fill="#0d171c" opacity="0.3"/>
      {hl_car_r}
      <g class="bob">
        <path d="M62,15 Q62,11 57,10 L46,8 L38,2 Q35,0.5 29,0.5 L18,0.5 Q13,0.5 9,6 L3,9 Q1,10 1,14 L1,17.5 Q1,19 4,19 L59,19 Q62,19 62,16 Z"
              fill="{silver_car}" stroke="{ink}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M44,8 L37,2.5 L27,2.5 L27,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <path d="M25,2.5 L17,2.5 L12,8.5 L25,8.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <rect x="57.5" y="11.5" width="4" height="2.8" rx="0.8" fill="#fff5b8" stroke="{ink}" stroke-width="0.7"/>
        <rect x="1.5" y="10.5" width="3.5" height="3.2" rx="0.6" fill="#ff3d3d"/>
      </g>
      <use href="#wheel-sm-cw" x="14" y="18.5"/>
      <use href="#wheel-sm-cw" x="50" y="18.5"/>
    </g>

    <!-- GREY RAMP SEDAN facing LEFT -->
    <g id="sedan-ramp-left">
      {hl_ramp_l}
      <path d="M1,11 Q1,8 5,7.2 L13,5.8 L19,1.2 Q22,0 27,0 L35,0 Q39,0 42,4.5 L47,6.8 Q49,7.8 49,10.5 L49,13 L1,13 Z"
            fill="{ramp_car}" stroke="{ink}" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M15,6 L20,1.8 L28,1.8 L28,6.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.8"/>
      <path d="M30,1.8 L36,1.8 L40,6.5 L30,6.5 Z" fill="{train_win}" stroke="{ink}" stroke-width="0.8"/>
      <rect x="1" y="8.2" width="3" height="2" rx="0.5" fill="#fff5b8"/>
      <rect x="46" y="7.8" width="2.5" height="2.4" rx="0.4" fill="#ff3d3d"/>
    </g>

    <!-- LAGOS RED LINE TRAIN facing RIGHT (moves LEFT -> RIGHT) -->
    <g id="red-line-train">
      {hl_train_r}
      <rect x="0" y="3" width="128" height="26" rx="2" fill="{train_body}" stroke="{ink}" stroke-width="1.2"/>
      <rect x="0" y="3" width="128" height="3.5" fill="#c94646"/>
      <rect x="0" y="23.5" width="128" height="3.5" fill="#c94646"/>
      <rect x="6" y="10" width="26" height="9" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
      <rect x="37" y="8.5" width="14" height="17" rx="1" fill="#8fa3ad" stroke="{ink}" stroke-width="0.9"/>
      <line x1="44" y1="8.5" x2="44" y2="25.5" stroke="{ink}" stroke-width="0.8"/>
      <rect x="56" y="10" width="26" height="9" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
      <rect x="87" y="8.5" width="14" height="17" rx="1" fill="#8fa3ad" stroke="{ink}" stroke-width="0.9"/>
      <line x1="94" y1="8.5" x2="94" y2="25.5" stroke="{ink}" stroke-width="0.8"/>
      <rect x="106" y="10" width="18" height="9" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
      <rect x="128" y="6" width="5" height="22" fill="#2a3a42"/>
      <path d="M133,3 L236,3 Q252,3 266,22 L270,29 L133,29 Z" fill="{train_body}" stroke="{ink}" stroke-width="1.2"/>
      <path d="M133,3 L236,3 Q246,3 255,11 L246,11 Q238,6.5 230,6.5 L133,6.5 Z" fill="#c94646"/>
      <path d="M133,23.5 L258,23.5 L265,27 L133,27 Z" fill="#c94646"/>
      <path d="M238,5 Q253,8 267,25 L255,25 Q245,14 235,9 Z" fill="#c94646"/>
      <path d="M242,7.5 Q251,10 258,19 L248,19 Q244,13 240,10 Z" fill="#324754" stroke="{ink}" stroke-width="0.9"/>
      <rect x="139" y="10" width="24" height="9" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
      <rect x="168" y="8.5" width="14" height="17" rx="1" fill="#8fa3ad" stroke="{ink}" stroke-width="0.9"/>
      <line x1="175" y1="8.5" x2="175" y2="25.5" stroke="{ink}" stroke-width="0.8"/>
      <rect x="187" y="10" width="24" height="9" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
      <rect x="216" y="8.5" width="14" height="17" rx="1" fill="#8fa3ad" stroke="{ink}" stroke-width="0.9"/>
      <line x1="223" y1="8.5" x2="223" y2="25.5" stroke="{ink}" stroke-width="0.8"/>
    </g>
  </defs>

  <style>
    .spin-ccw {{ transform-box: fill-box; transform-origin: center; animation: wheelCCW 0.45s linear infinite; }}
    .spin-cw  {{ transform-box: fill-box; transform-origin: center; animation: wheelCW 0.42s linear infinite; }}
    @keyframes wheelCCW {{ from {{ transform: rotate(0deg); }} to {{ transform: rotate(-360deg); }} }}
    @keyframes wheelCW  {{ from {{ transform: rotate(0deg); }} to {{ transform: rotate(360deg); }} }}
    .bob {{ animation: roadBob 0.55s ease-in-out infinite alternate; }}
    @keyframes roadBob {{ from {{ transform: translateY(0px); }} to {{ transform: translateY(-0.9px); }} }}
    .beacon {{ animation: blink 1.8s ease-in-out infinite; }}
    @keyframes blink {{ 0%, 100% {{ opacity: 1; }} 50% {{ opacity: 0.2; }} }}
    .move-west {{ animation: driveWest 28s linear infinite; }}
    @keyframes driveWest {{ 0% {{ transform: translateX(2120px); }} 100% {{ transform: translateX(-220px); }} }}
    .move-east {{ animation: driveEast 23s linear infinite; }}
    @keyframes driveEast {{ 0% {{ transform: translateX(-220px); }} 100% {{ transform: translateX(2120px); }} }}
    .move-train {{ animation: driveTrain 16s ease-in-out infinite; animation-delay: -5.5s; }}
    @keyframes driveTrain {{ 0% {{ transform: translateX(-285px); }} 32% {{ transform: translateX(18px); }} 55% {{ transform: translateX(18px); }} 100% {{ transform: translateX(355px); }} }}
    .move-ramp {{ animation: driveRamp 11s linear infinite; }}
    @keyframes driveRamp {{
      0%   {{ transform: translate(2020px, 366px) rotate(5.4deg); }}
      74%  {{ transform: translate(1560px, 325px) rotate(5.4deg); }}
      82%  {{ transform: translate(1528px, 323px) rotate(0deg); }}
      100% {{ transform: translate(1435px, 323px) rotate(0deg); }}
    }}
  </style>

  <g clip-path="url(#scene-clip)">
    <!-- 1. PALM TREES & GREENERY (behind flyover & terminal) -->
    {palms_svg}
    <path d="M1780,420 Q1795,410 1815,416 Q1835,408 1860,416 Q1885,410 1915,416 Q1945,408 1975,416 Q1990,411 2000,415 L2000,422 L1780,422 Z" fill="{bush_fill}" stroke="{ink}" stroke-width="1"/>
    <!-- Left park tree -->
    <g transform="translate(662,418)">
      <rect x="-3" y="-22" width="6" height="22" fill="{palm_trunk}" stroke="{ink}" stroke-width="1"/>
      <path d="M-20,-22 Q-26,-38 -10,-42 Q-4,-54 12,-46 Q26,-44 22,-28 Q26,-18 10,-18 L-14,-18 Z" fill="{palm_leaf}" stroke="{ink}" stroke-width="1.2"/>
    </g>

    <!-- 2. OSHODI TRANSPORT INTERCHANGE TERMINAL 3 (Right-Center Iconic Glass Building) -->
    <g id="terminal-3">
      <!-- Outer angled architectural roof/shell -->
      <path d="M1178,422 L1190,290 Q1191,275 1206,271 L1546,188 Q1566,184 1561,206 L1510,422 Z"
            fill="{glass_frame}" stroke="{ink}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Glass curtain wall -->
      <polygon points="1186,422 1198,285 1494,206 1502,206 1478,422" fill="{glass_bg}" stroke="{ink}" stroke-width="1.3"/>
      <g clip-path="url(#t3-glass-clip)">
        {"".join(t3_grid_lines)}
        {"".join(t3_lit_panes)}
        <!-- Glass diagonal sheen -->
        <polygon points="1220,422 1320,250 1355,250 1255,422" fill="#ffffff" opacity="0.06"/>
      </g>
      <!-- Lower Terminal 3 Canopy & Truss -->
      <rect x="1220" y="353" width="196" height="26" fill="{concrete}" fill-opacity="0.22" stroke="{ink}" stroke-width="1.4"/>
      {canopy_truss}
      <!-- Lower canopy pillars -->
      <rect x="1256" y="379" width="11" height="43" fill="{concrete}" stroke="{ink}" stroke-width="1.2"/>
      <rect x="1312" y="379" width="11" height="43" fill="{concrete}" stroke="{ink}" stroke-width="1.2"/>
      <rect x="1396" y="379" width="11" height="43" fill="{concrete}" stroke="{ink}" stroke-width="1.2"/>
      <!-- Terminal 3 Signage Banner -->
      <rect x="1368" y="272" width="80" height="26" rx="2" fill="{sign_bg}" stroke="{ink}" stroke-width="1.2"/>
      <text x="1408" y="283" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="6.4" fill="{sign_text}">OSHODI TRANSPORT</text>
      <text x="1408" y="292" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="6.4" fill="{sign_text}">INTERCHANGE</text>
      <!-- Sloped skybridge entry ramp into Terminal 3 -->
      <polygon points="1380,298 1424,298 1468,354 1424,354" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
      <!-- Terminal 3 Concrete Core -->
      <rect x="1420" y="340" width="56" height="82" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
      <text x="1448" y="376" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="8.2" fill="{sign_text}">TERMINAL 3</text>
    </g>

    <!-- Perimeter fence between skybridge & Terminal 3 -->
    <g id="perimeter-fence">
      <rect x="1036" y="400" width="144" height="20" fill="{concrete_shade}" opacity="0.45" stroke="{ink}" stroke-width="1"/>
      <rect x="1036" y="411" width="144" height="9" fill="#9c5a49" stroke="{ink}" stroke-width="1"/>
      <g fill="{concrete}" stroke="{ink}" stroke-width="1">
        <rect x="1036" y="395" width="6" height="25"/><rect x="1064" y="395" width="6" height="25"/>
        <rect x="1092" y="395" width="6" height="25"/><rect x="1120" y="395" width="6" height="25"/>
        <rect x="1148" y="395" width="6" height="25"/><rect x="1174" y="395" width="6" height="25"/>
      </g>
    </g>

    <!-- 3. ELEVATED FLYOVER RAMP & STREETLAMPS (Right) -->
    <g id="flyover-ramp">
      <!-- Streetlamps -->
      <g stroke="{steel_light}" stroke-width="2.4" fill="none" stroke-linecap="round">
        <path d="M1588,337 L1588,280 Q1588,275 1598,275"/>
        <path d="M1728,350 L1728,293 Q1728,288 1738,288"/>
        <path d="M1864,363 L1864,305 Q1864,300 1874,300"/>
      </g>
      {ramp_lamp_cones}
      <!-- Flyover support columns -->
      <g fill="{concrete}" stroke="{ink}" stroke-width="1.3">
        <rect x="1532" y="352" width="14" height="70"/><rect x="1528" y="346" width="22" height="8" rx="1"/>
        <rect x="1694" y="366" width="14" height="56"/><rect x="1690" y="360" width="22" height="8" rx="1"/>
        <rect x="1858" y="381" width="14" height="41"/><rect x="1854" y="375" width="22" height="8" rx="1"/>
      </g>
      <!-- Animated Ramp Cars (behind railing, on ramp deck) -->
      <g clip-path="url(#ramp-clip)">
        <g class="move-ramp" style="animation-delay: -5.2s;"><use href="#sedan-ramp-left"/></g>
        <g class="move-ramp" style="animation-delay: -10.7s;"><use href="#sedan-ramp-left"/></g>
      </g>
      <!-- Ramp concrete deck & safety rail -->
      <polygon points="1476,337 1564,337 2000,377 2000,393 1564,352 1476,352" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
      <polygon points="1476,348 1564,348 2000,388 2000,393 1564,352 1476,352" fill="{concrete_shade}"/>
      <polyline points="1476,331 1564,331 2000,371" fill="none" stroke="{steel}" stroke-width="2"/>
    </g>

    <!-- 4. CABLE-STAYED PEDESTRIAN SKYBRIDGE (Center) -->
    <g id="skybridge">
      <!-- Stay cables -->
      {cables_svg}
      <!-- Support columns -->
      <rect x="606" y="328" width="12" height="94" fill="{concrete}" stroke="{ink}" stroke-width="1.3"/>
      <rect x="601" y="326" width="22" height="6" fill="{concrete_shade}" stroke="{ink}" stroke-width="1.2"/>
      <rect x="1072" y="328" width="12" height="94" fill="{concrete}" stroke="{ink}" stroke-width="1.3"/>
      <rect x="1067" y="326" width="22" height="6" fill="{concrete_shade}" stroke="{ink}" stroke-width="1.2"/>
      <!-- Bridge Deck & Warren Truss -->
      <rect x="498" y="297" width="884" height="4" fill="{concrete}" stroke="{ink}" stroke-width="1.2"/>
      <rect x="516" y="325" width="866" height="4" fill="{steel}" stroke="{ink}" stroke-width="1.2"/>
      {left_truss}
      {right_truss}
      <!-- Central Steel Pylon Tower -->
      <rect x="832" y="108" width="26" height="304" fill="none" stroke="{steel}" stroke-width="3"/>
      {tower_bracing}
      {tower_beacon}
      <!-- Tower concrete pedestal -->
      <rect x="826" y="408" width="38" height="14" fill="{concrete}" stroke="{ink}" stroke-width="1.3"/>
      <!-- Left Staircase Tower & Pedestrian Ramp -->
      <rect x="466" y="302" width="52" height="120" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
      <rect x="474" y="314" width="26" height="40" fill="none" stroke="{steel}" stroke-width="2"/>
      <rect x="474" y="362" width="26" height="44" fill="none" stroke="{steel}" stroke-width="2"/>
      <line x1="474" y1="362" x2="500" y2="406" stroke="{steel}" stroke-width="1.8"/>
      <line x1="500" y1="362" x2="474" y2="406" stroke="{steel}" stroke-width="1.8"/>
      <!-- Staircase flights descending to Oshodi Station -->
      <polygon points="466,336 420,336 376,374 340,404 364,404 398,374 426,350 466,350" fill="{concrete}" stroke="{ink}" stroke-width="1.3"/>
      <polyline points="466,320 416,320 368,360 330,368" fill="none" stroke="{steel}" stroke-width="3"/>
    </g>

    <!-- 5. OSHODI RED LINE RAIL STATION (Left) -->
    <g id="oshodi-station">
      {station_glow}
      <!-- Station Signage -->
      <text x="164" y="354" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="16" letter-spacing="0.5" fill="{sign_text}">OSHODI STATION</text>
      <circle cx="245" cy="348" r="6" fill="none" stroke="{station_badge}" stroke-width="2.8"/>
      <!-- Animated Red Line Train (gliding LEFT -> RIGHT behind station pillars) -->
      <g clip-path="url(#train-clip)">
        <g transform="translate(0, 373)">
          <g class="move-train"><use href="#red-line-train"/></g>
        </g>
        <!-- Foreground station canopy pillars -->
        <g fill="{concrete}" stroke="{ink}" stroke-width="1.2">
          <rect x="23" y="366" width="6" height="38"/>
          <rect x="107" y="366" width="6" height="38"/>
          <rect x="190" y="366" width="6" height="38"/>
          <rect x="274" y="366" width="6" height="38"/>
        </g>
      </g>
      <!-- Station Roof Canopy -->
      <rect x="0" y="359" width="330" height="8" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
      <rect x="0" y="364" width="330" height="3" fill="{concrete_shade}"/>
      <!-- Station Platform Wall -->
      <rect x="0" y="402" width="526" height="22" fill="{concrete}" stroke="{ink}" stroke-width="1.4"/>
    </g>

    <!-- 6. SIDEWALK, T-JUNCTION, CURBS & TWO-WAY HIGHWAY -->
    <g id="highway">
      <!-- Sidewalk -->
      <rect x="0" y="422" width="2000" height="7" fill="{sidewalk}"/>
      <!-- Asphalt Road Surface -->
      <rect x="0" y="429" width="2000" height="42" fill="{road_fill}"/>
      <rect x="0" y="429" width="2000" height="4" fill="{road_top}"/>
      <!-- Side street T-junction opening -->
      <polygon points="692,422 798,422 812,434 678,434" fill="{road_fill}"/>
      <!-- Stationary Front-Facing Vehicles waiting at T-Junction -->
      {t_junction_hl}
      <g id="t-junction-vehicles">
        <!-- Front-facing Yellow Danfo -->
        <rect x="717" y="401" width="28" height="24" rx="4" fill="{danfo_body}" stroke="{ink}" stroke-width="1.2"/>
        <rect x="720" y="405" width="22" height="9" rx="1.5" fill="{train_win}" stroke="{ink}" stroke-width="0.9"/>
        <rect x="719" y="417" width="5" height="3" fill="#fff5b8"/>
        <rect x="738" y="417" width="5" height="3" fill="#fff5b8"/>
        <rect x="719" y="424" width="5" height="4" rx="1" fill="#1b262c"/>
        <rect x="738" y="424" width="5" height="4" rx="1" fill="#1b262c"/>
        <!-- Front-facing Yellow Cab -->
        <rect x="758" y="409" width="22" height="16" rx="3" fill="{danfo_body}" stroke="{ink}" stroke-width="1.1"/>
        <rect x="761" y="411" width="16" height="6" rx="1" fill="{train_win}" stroke="{ink}" stroke-width="0.8"/>
        <rect x="760" y="419" width="4" height="2.5" fill="#fff5b8"/>
        <rect x="774" y="419" width="4" height="2.5" fill="#fff5b8"/>
        <rect x="760" y="424" width="4" height="3.5" rx="1" fill="#1b262c"/>
        <rect x="774" y="424" width="4" height="3.5" rx="1" fill="#1b262c"/>
      </g>
      <!-- Lagos Black & White Striped Curbs -->
      {curbs_left}
      {curbs_right}
      <!-- Center Dashed Highway Divider -->
      <line x1="12" y1="451" x2="1995" y2="451" stroke="{road_dash}" stroke-width="3.2" stroke-dasharray="26 42"/>
    </g>

    <!-- 7. TOP / FAR HIGHWAY LANE: ALL facing LEFT, moving RIGHT -> LEFT (Westbound) -->
    <g id="westbound-traffic">
      <g transform="translate(0, 404)"><g class="move-west" style="animation-delay: -24.2s;"><use href="#danfo-left"/></g></g>
      <g transform="translate(0, 417)"><g class="move-west" style="animation-delay: -20.2s;"><use href="#sedan-white-left"/></g></g>
      <g transform="translate(0, 404)"><g class="move-west" style="animation-delay: -7.9s;"><use href="#danfo-left"/></g></g>
      <g transform="translate(0, 399)"><g class="move-west" style="animation-delay: -5.4s;"><use href="#brt-red-left"/></g></g>
      <g transform="translate(0, 417)"><g class="move-west" style="animation-delay: -3.2s;"><use href="#sedan-red-left"/></g></g>
      <g transform="translate(0, 404)"><g class="move-west" style="animation-delay: -1.1s;"><use href="#danfo-left"/></g></g>
    </g>

    <!-- 8. BOTTOM / FOREGROUND HIGHWAY LANE: ALL facing RIGHT, moving LEFT -> RIGHT (Eastbound) -->
    <g id="eastbound-traffic">
      <g transform="translate(0, 416)"><g class="move-east" style="animation-delay: -10.5s;"><use href="#brt-blue-right"/></g></g>
      <g transform="translate(0, 424)"><g class="move-east" style="animation-delay: -14.8s;"><use href="#danfo-right"/></g></g>
      <g transform="translate(0, 437)"><g class="move-east" style="animation-delay: -2.6s;"><use href="#sedan-silver-right"/></g></g>
    </g>
  </g>
</svg>
'''


def main():
    day_svg = generate_svg("day")
    night_svg = generate_svg("night")
    day_path = OUT_DIR / "oshodi-day-animated.svg"
    night_path = OUT_DIR / "oshodi-night-animated.svg"
    day_path.write_text(day_svg, encoding="utf-8")
    night_path.write_text(night_svg, encoding="utf-8")
    print(f"Wrote {day_path.name} ({len(day_svg):,} bytes) and {night_path.name} ({len(night_svg):,} bytes)")


if __name__ == "__main__":
    main()
