# -*- coding: utf-8 -*-
"""Animated logo of Mau Roboty: the mark is a purse, its dot is the clasp.
Four coins (same colour as the mark: rings with the mark's line thickness) fall into the top
opening in a quick row, 0.2 s apart. Every coin nudges the bottom down a little; after the
last one the bottom springs and settles, sagged. Only the bottom moves: the sides, the top and
the clasp keep their shape. Then the bottom springs back up and the loop starts again.

How the bottom sags: the lower band of the mark (everything below a diagonal through the empty
middle) moves down by A * profile(x). The profile is zero at both sides, so the side edges
never move; inside one band the shift depends on x only, so its thickness stays the same.
Long straight pieces are cut into short cubics first, so they bend smoothly.

python3 tools/wallet.py   -> img/logo-animated.svg        (navy; white when the system is dark)
                             img/logo-animated-white.svg  (white, for dark cards; index.html banner)
                             img/logo-white.svg           (static white mark, shown with «reduce motion»)
                             img/logo-animated-navy.svg   (always navy, for the light theme; index.html «Три кроки»)
                             img/logo-navy.svg            (static navy mark, «reduce motion»)
"""
import math, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = open(os.path.join(ROOT, "img", "logo.svg"), encoding="utf-8").read()
BODY, DOT = re.findall(r'd="([^"]+)"', LOGO)   # only absolute M L C Z

W, H = 2288, 1603
VB = "-130 -1450 2548 3353"      # room above for the falling coins, below for the sagging bottom
LINE = 120                      # thickness of the mark's line
COIN_R = 255                    # outer radius of a coin
CLASP = (1731.45, 494.62)
SAG = (600, 1450, 1950)         # sag profile along x: starts, deepest, gone (side edges are outside)
DUR = 3.95                      # seconds per loop (2.45 s after the last coin)
LAND = [0.9, 1.1, 1.3, 1.5]     # when each coin disappears into the purse: 0.2 s apart
COIN_X = [1150, 1185, 1120, 1165]
FALL = 0.78                     # seconds a coin is in the air (same speed as before over the longer drop)
TOP = -1100                     # where a coin starts (translate y; the coin is drawn at cy=60)
EASE = ".35 0 .25 1"

# ---------- geometry ----------
def smooth(e0, e1, v):
    t = min(1, max(0, (v - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

def lower(x, y):
    """1 = lower band (the bottom), 0 = the rest. Split through the empty middle of the mark."""
    return smooth(-110, 110, (y - (840 - 0.75 * (x - 1100))) * 0.8)

def softplus(u, k=90.0):
    return k * math.log1p(math.exp(u / k)) if u < 40 * k else u

def profile(x):
    """0 at the left side, rises in a straight line (so the slanted bottom band stays straight,
    just less steep), then fades out before the right side."""
    a, m, b = SAG
    rise = (softplus(x - a) - softplus(x - m)) / (m - a)
    return max(0.0, rise * (1 - smooth(m - 100, b, x)))

def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)

def split_cubic(p0, p1, p2, p3, n):
    out = []
    for i in range(n):
        t = 1 / (n - i)
        a, b, c = lerp(p0, p1, t), lerp(p1, p2, t), lerp(p2, p3, t)
        d, e = lerp(a, b, t), lerp(b, c, t)
        f = lerp(d, e, t)
        out.append((a, d, f))
        p0, p1, p2 = f, e, c
    return out

def pieces(d, step=170):
    toks = re.findall(r"[A-Za-z]|-?\d+(?:\.\d+)?", d)
    i, cur, subs = 0, None, []
    def pt():
        nonlocal i
        i += 2
        return (float(toks[i - 2]), float(toks[i - 1]))
    while i < len(toks):
        cmd = toks[i]; i += 1
        if cmd == "M":
            cur = pt(); subs.append([cur, []])
        elif cmd == "L":
            p = pt()
            n = max(1, math.ceil(math.dist(cur, p) / step))
            subs[-1][1] += split_cubic(cur, lerp(cur, p, 1 / 3), lerp(cur, p, 2 / 3), p, n)
            cur = p
        elif cmd == "C":
            c1, c2, p = pt(), pt(), pt()
            n = max(1, math.ceil((math.dist(cur, c1) + math.dist(c1, c2) + math.dist(c2, p)) / (2.5 * step)))
            subs[-1][1] += split_cubic(cur, c1, c2, p, n)
            cur = p
    return subs

SUBS = pieces(BODY)

def body(a):
    """Purse outline with the bottom sagged by a (logo units)."""
    def q(p):
        x, y = p
        return "%d %d" % (round(x), round(y + a * profile(x) * lower(x, y)))
    return "".join("M" + q(s) + "".join("C" + " ".join(q(p) for p in seg) for seg in segs) + "Z"
                   for s, segs in SUBS)

# ---------- timeline helpers ----------
def track(keys, attr, kind=None, extra=""):
    """keys: [(seconds, value)], eased between. Returns an <animate>/<animateTransform>."""
    keys = sorted(keys)
    if keys[0][0] > 0:
        keys.insert(0, (0, keys[0][1]))
    if keys[-1][0] < DUR:
        keys.append((DUR, keys[-1][1]))
    kt = ";".join("%.4f" % (t / DUR) for t, _ in keys)
    vals = ";".join(str(v) for _, v in keys)
    spl = ";".join([EASE] * (len(keys) - 1))
    tag = "animateTransform" if kind else "animate"
    typ = f' type="{kind}"' if kind else ""
    return (f'<{tag} attributeName="{attr}"{typ} dur="{DUR}s" repeatCount="indefinite" '
            f'calcMode="spline" keyTimes="{kt}" keySplines="{spl}" values="{vals}"{extra}/>')

# bottom sag (logo units): a small nudge with every coin, then the spring after the last one
L1, L2, L3, L4 = LAND
SAG_KEYS = [(L1, 0), (L1 + .08, 22), (L2, 16), (L2 + .08, 38), (L3, 30), (L3 + .08, 55), (L4, 48),
            (L4 + .16, 95), (L4 + .38, 45), (L4 + .6, 60),
            (3.15, 60), (3.45, -12), (3.65, 4), (3.8, 0)]

def coin(i):
    land, x = LAND[i], COIN_X[i]
    start = land - FALL
    move = track([(start, f"0 {TOP}"), (land, "0 900"), (land + .01, f"0 {TOP}")], "transform", "translate")
    fade = track([(start, 0), (start + .09, 1), (land, 1), (land + .01, 0)], "opacity")
    return (f'<g opacity="0">{move}{fade}'
            f'<circle class="wl" cx="{x}" cy="60" r="{COIN_R - LINE / 2:g}" fill="none" stroke-width="{LINE}"/></g>')

def svg(css):
    # the coin is visible only above the lower edge of the front wall (and of the left line it runs into),
    # so it is cut only along an edge that is drawn; on the way it passes over the wall in the same colour
    clip = '<clipPath id="wCoinClip"><path d="M-600 -2000H2900V137H1806L1720 118 1633 154 1565 207 1290 421 1043 615 926 704 793 779 661 798 495 724 -600 724Z"/></clipPath>'
    coins = '<g clip-path="url(#wCoinClip)">' + "".join(coin(i) for i in range(4)) + "</g>"
    morph = track([(t, body(a)) for t, a in SAG_KEYS], "d")
    cx, cy = CLASP
    clasp = (f'<g transform="translate({cx} {cy})"><g>'
             f'<path class="wf" transform="translate({-cx} {-cy})" d="{DOT}"/></g></g>')
    purse = (f'<g><g>'
             f'<path class="wf" d="{body(0)}">{morph}</path>{clasp}</g></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="254" height="334">'
            f'<style>{css}</style><defs>{clip}</defs>{purse}{coins}</svg>\n')

NAVY = ".wf{fill:#1F2A4F}.wl{stroke:#1F2A4F}@media (prefers-color-scheme:dark){.wf{fill:#fff}.wl{stroke:#fff}}"
WHITE = ".wf{fill:#fff}.wl{stroke:#fff}"
NAVY_FIXED = ".wf{fill:#1F2A4F}.wl{stroke:#1F2A4F}"

if __name__ == "__main__":
    img = os.path.join(ROOT, "img")
    open(os.path.join(img, "logo-animated.svg"), "w", encoding="utf-8").write(svg(NAVY))
    open(os.path.join(img, "logo-animated-white.svg"), "w", encoding="utf-8").write(svg(WHITE))
    open(os.path.join(img, "logo-white.svg"), "w", encoding="utf-8").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="254" height="334">'
        f'<path fill="#fff" d="{BODY}"/><path fill="#fff" d="{DOT}"/></svg>\n')
    open(os.path.join(img, "logo-animated-navy.svg"), "w", encoding="utf-8").write(svg(NAVY_FIXED))
    open(os.path.join(img, "logo-navy.svg"), "w", encoding="utf-8").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="254" height="334">'
        f'<path fill="#1F2A4F" d="{BODY}"/><path fill="#1F2A4F" d="{DOT}"/></svg>\n')
    for f in ("logo-animated.svg", "logo-animated-white.svg", "logo-animated-navy.svg"):
        print(f, os.path.getsize(os.path.join(img, f)) // 1024, "KB")
