# -*- coding: utf-8 -*-
"""Fan of square folders (one quiet sheet inside) for the .promo banner of Mau Roboty.
Local tile space: x 0..s, y -s..0 (bottom-left corner on the pivot).

Output: <div class="promo__fan"> with one shared <svg> of defs and a separate small <svg> per folder.
Each folder is its own HTML element, turned by CSS (transform-origin = the pivot), so the browser
paints the heavy paper filters once and the opening animation only rotates ready layers (smooth on phones).
Box: 800x560 (aspect-ratio in css/home.css); positions in % of the box."""
import math, sys

W, H = 800, 560
PX, PY = 90, 500
SIZES = [576, 412, 294, 210, 150]
AB, AF = 20, -30
K = 0.26                    # badge = 26 % of the side
Q = K * 0.086 / 0.31        # inset from front's top & right
FRONT = 0.80                # front panel height share
N = len(SIZES)
FILLS = ["#4fa3ff", "#9b85ff", "#ff74b6", "#ff7a63", "#ffc533"]
# icon gradient on the white badge: the folder's own hue, light -> deep (top-left -> bottom-right)
ICON_GRAD = [("#5aaeff", "#1d5fe6"), ("#a58fff", "#5f3fe0"), ("#ff7fbd", "#d92c80"), ("#ff8a70", "#d9432c"), ("#ffbe2e", "#e57a00")]
ICONS = {
    "laptop": '<rect x="5" y="4.5" width="14" height="10" rx="1.5"/><path d="M5 14.5h14l2.2 4a1 1 0 01-.9 1.5H3.7a1 1 0 01-.9-1.5z"/><path d="M10.5 17.5h3"/>',
    "hardhat": '<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>',   # Lucide "hard-hat" (ISC), see THIRD-PARTY-NOTICES.md
    "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',   # Lucide "wrench" (ISC)
    "document": '<path d="M6.5 3h7.5l4 4v14h-11.5z"/><path d="M14 3v4h4M9.5 12h5M9.5 15.5h5"/>',
    "briefcase": '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7M3 12.5h18M12 11.5v2.2"/>',
}
ORDER = ["laptop", "hardhat", "wrench", "document", "briefcase"]

def shade(hexc, f):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02x%02x%02x" % tuple(round(c * f) for c in (r, g, b))

def mix(c1, c2, t):
    a = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x + (y - x) * t) for x, y in zip(a, b))

def f1(v): return f"{v:.1f}"

M = 48                      # layer margin around a folder: room for its drop shadow
out = ['<div class="promo__fan" aria-hidden="true">', '<svg class="promo__defs" width="0" height="0" focusable="false">', '  <defs>',
       '    <filter id="promoShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-6" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".32"/></filter>',
       '    <filter id="promoInner" x="-5%" y="-30%" width="110%" height="160%"><feDropShadow dx="0" dy="-3" stdDeviation="4" flood-color="#000" flood-opacity=".22"/></filter>']
for i in range(N):
    out.append(f'    <filter id="promoPaper{i}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">'
               f'<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="{11 + i * 7}" result="g"/>'
               f'<feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="{5 + i * 13}" result="b"/>'
               f'<feTurbulence type="turbulence" baseFrequency=".09 .16" numOctaves="2" seed="{3 + i * 5}" result="f"/>'
               f'<feComposite in="g" in2="b" operator="arithmetic" k2=".55" k3=".45" result="gb"/>'
               f'<feComposite in="gb" in2="f" operator="arithmetic" k2=".85" k3=".3" k4="-.08" result="m"/>'
               f'<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="1" seed="{29 + i * 3}" result="sp"/>'
               f'<feComponentTransfer in="sp" result="sp2"><feFuncR type="discrete" tableValues="1 1 1 1 1 1 1 1 .55"/><feFuncG type="discrete" tableValues="1 1 1 1 1 1 1 1 .55"/><feFuncB type="discrete" tableValues="1 1 1 1 1 1 1 1 .55"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>'
               f'<feBlend in="m" in2="sp2" mode="multiply"/>'
               f'<feColorMatrix values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 0 1"/>'
               f'<feComposite operator="in" in2="SourceGraphic"/></filter>')
for i, (c1, c2) in enumerate(ICON_GRAD):
    out.append(f'    <linearGradient id="promoIcon{i}" gradientUnits="userSpaceOnUse" x1="2" y1="3" x2="22" y2="21"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')
out.append('    <linearGradient id="promoTone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient>')
out.append('  </defs>')
out.append('</svg>')

for i in range(N):
    s = SIZES[i]
    a = AB + (AF - AB) * i / (N - 1)
    col = FILLS[i]
    back = shade(col, 0.80)
    r = 0.12 * s                       # corner radius
    ft = -FRONT * s                    # front panel top
    bt = -0.90 * s                     # back panel top (right part)
    tw = 0.40 * s                      # tab width
    tr = 0.04 * s                      # small radius on the tab
    tt = bt - 0.05 * s                 # tab top: 5 % above the back panel
    # back panel with a tab at the top-left; overall silhouette stays square
    back_d = (f"M0 {f1(-r)}V{f1(tt + tr)}Q0 {f1(tt)} {f1(tr)} {f1(tt)}H{f1(tw - 0.06 * s)}"
              f"C{f1(tw - 0.02 * s)} {f1(tt)} {f1(tw - 0.01 * s)} {f1(bt)} {f1(tw + 0.04 * s)} {f1(bt)}"
              f"H{f1(s - r)}Q{f1(s)} {f1(bt)} {f1(s)} {f1(bt + r)}V{f1(-r)}Q{f1(s)} 0 {f1(s - r)} 0H{f1(r)}Q0 0 0 {f1(-r)}Z")
    front_d = f'x="0" y="{f1(ft)}" width="{f1(s)}" height="{f1(-ft)}" rx="{f1(r)}"'
    L = s + 2 * M
    pos = (f"left:{(PX - M) / W * 100:.3f}%;top:{(PY - s - M) / H * 100:.3f}%;width:{L / W * 100:.3f}%;height:{L / H * 100:.3f}%;"
           f"transform-origin:{M / L * 100:.3f}% {(s + M) / L * 100:.3f}%")
    g = [f'<svg class="promo__tile" style="--a:{a:.1f}deg;--i:{i};{pos}" viewBox="{-M} {-s - M} {L} {L}" focusable="false">',
         '  <g>',
         f'    <g filter="url(#promoShadow)">',
         f'      <path d="{back_d}" fill="{back}"/>',
         f'      <path class="promo__paper" d="{back_d}" fill="#808080" filter="url(#promoPaper{i})"/>']
    # attachment: one quiet sheet, barely peeking out, tinted towards the folder colour
    paper = mix(col, "#ffffff", 0.82)
    x0, x1, top = 0.10, 0.90, -0.865
    g.append(f'      <rect x="{f1(x0 * s)}" y="{f1(top * s)}" width="{f1((x1 - x0) * s)}" height="{f1(0.4 * s)}" rx="{f1(0.025 * s)}" fill="{paper}" transform="rotate(-1 {f1(s / 2)} {f1(top * s)})"/>')
    g += [f'      <rect {front_d} fill="{col}" filter="url(#promoInner)"/>',
          f'      <rect class="promo__paper" {front_d} fill="#808080" filter="url(#promoPaper{i})"/>',
          f'      <rect {front_d} fill="url(#promoTone)"/>',
          f'      <path d="M{f1(r * 0.6)} {f1(ft + 0.75)}H{f1(s - r * 0.6)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"/>',
          '    </g>']
    # badge on the front panel, top-right corner
    B, d = K * s, Q * s
    bx, by = s - d - B, ft + d
    k = B / 24 * 0.72
    g += [f'    <g class="promo__logo" transform="translate({f1(bx)} {f1(by)})">',
          f'      <rect width="{f1(B)}" height="{f1(B)}" rx="{f1(B * 0.26)}" fill="#fff"/>',
          f'      <g transform="translate({f1(B * 0.14)} {f1(B * 0.14)}) scale({k:.3f})" fill="none" stroke="url(#promoIcon{i})" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICONS[ORDER[i]]}</g>',
          '    </g>', '  </g>', '</svg>']
    out += g
out.append('</div>')
print("\n".join(out))
