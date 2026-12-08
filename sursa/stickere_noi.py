# Genereaza stickerele cu mesaje (romana + engleza) ca SVG in stickere/svg/.
# Dupa rulare, SVG-urile se transforma in PNG (vezi README, sectiunea Stickere).
#   python sursa/stickere_noi.py
# Textele au data-maxw: la randare, daca un text e prea lat, se strange ca sa incapa.

from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "stickere" / "svg"
FONT = "Impact, 'Arial Black', sans-serif"

BALL_DEFS = """<radialGradient id="shade" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#f1f1f1"/><stop offset="1" stop-color="#b9b9b9"/></radialGradient>
<clipPath id="bc"><circle cx="400" cy="400" r="300"/></clipPath>
<g id="sector"><polygon points="400,220 480.8,161.3 450,66.2 350,66.2 319.2,161.3" fill="#1a1a1a"/><line x1="400" y1="310" x2="400" y2="220"/><line x1="480.8" y1="161.3" x2="602" y2="249.4"/></g>
<g id="ball"><circle cx="400" cy="400" r="300" fill="url(#shade)"/><g clip-path="url(#bc)" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"><polygon points="400,310 485.6,372.2 452.9,472.8 347.1,472.8 314.4,372.2" fill="#1a1a1a"/><use xlink:href="#sector"/><use xlink:href="#sector" transform="rotate(72 400 400)"/><use xlink:href="#sector" transform="rotate(144 400 400)"/><use xlink:href="#sector" transform="rotate(216 400 400)"/><use xlink:href="#sector" transform="rotate(288 400 400)"/></g><circle cx="400" cy="400" r="300" fill="none" stroke="#1a1a1a" stroke-width="8"/></g>"""


def svg(w, h, body, ball=False):
    defs = f"<defs>{BALL_DEFS}</defs>" if ball else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">{defs}\n{body}</svg>\n')


def text(x, y, s, size, fill, stroke="#1a1a1a", sw=None, maxw=None, extra=""):
    sw = sw if sw is not None else max(6, round(size * 0.11))
    mw = f' data-maxw="{maxw}"' if maxw else ""
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" text-anchor="middle" dominant-baseline="central" '
            f'paint-order="stroke" stroke-linejoin="round" font-size="{size}" letter-spacing="3" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{mw}{extra}>{s}</text>\n')


def ball(x, y, scale):
    return f'<use xlink:href="#ball" transform="translate({x} {y}) scale({scale})"/>\n'


def star_points(cx, cy, r1, r2, n):
    import math
    pts = []
    for i in range(2 * n):
        r = r1 if i % 2 == 0 else r2
        a = math.pi * i / n - math.pi / 2
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return " ".join(pts)


# ---------- forme ----------

def burst(lines, fill, color, stroke="#1a1a1a", with_ball=False, outline="#fff"):
    """Stea cu multe colturi (explozie) si 1-2 randuri de text."""
    w = h = 700
    body = f'<polygon points="{star_points(350, 350, 340, 255, 16)}" fill="{fill}" stroke="{stroke}" stroke-width="14" stroke-linejoin="round"/>\n'
    if len(lines) == 1:
        body += text(350, 350, lines[0], 150, color, outline, 14, maxw=480)
    else:
        body += text(350, 275, lines[0], 110, color, outline, 12, maxw=420)
        body += text(350, 420, lines[1], 150, color, outline, 14, maxw=470)
    if with_ball:
        body += ball(520, 510, 0.25)
    return svg(w, h, f'<g transform="rotate(-6 350 350)">\n{body}</g>', ball=with_ball)


def banner(main, sub, bg, fg="#fff", sub_bg="#1a1a1a", sub_fg="#ffd600", with_ball=False):
    """Banda inclinata cu text mare si, optional, o banda mica dedesubt."""
    w, h = 1000, 380
    body = f'<rect x="40" y="50" width="920" height="200" rx="28" fill="{bg}" stroke="#1a1a1a" stroke-width="12"/>\n'
    body += f'<rect x="40" y="50" width="920" height="70" rx="28" fill="#fff" opacity="0.18"/>\n'
    # cu minge: textul sta mai la stanga, iar mingea pe capatul din dreapta al benzii
    cx = 440 if with_ball else 500
    body += text(cx, 152, main, 150, fg, "#1a1a1a", 14, maxw=680 if with_ball else 840)
    if sub:
        body += f'<rect x="{cx - 200}" y="250" width="400" height="90" rx="45" fill="{sub_bg}" stroke="#fff" stroke-width="7"/>\n'
        body += text(cx, 296, sub, 64, sub_fg, "#1a1a1a", 4, maxw=350)
    if with_ball:
        body += ball(790, 40, 0.27)
    return svg(w, h, f'<g transform="rotate(-4 500 190)">\n{body}</g>', ball=with_ball)


def bubble(lines, bg="#fff", fg="#1a1a1a", border="#1a1a1a"):
    """Balon de vorbit (ca in benzile desenate)."""
    w, h = 900, 560
    body = (f'<path d="M120 40 H780 Q860 40 860 120 V340 Q860 420 780 420 H360 L230 530 L250 420 H120 '
            f'Q40 420 40 340 V120 Q40 40 120 40 Z" fill="{bg}" stroke="{border}" stroke-width="14" stroke-linejoin="round"/>\n')
    if len(lines) == 1:
        body += text(450, 230, lines[0], 150, fg, "#fff", 10, maxw=740)
    else:
        body += text(450, 160, lines[0], 110, fg, "#fff", 8, maxw=740)
        body += text(450, 300, lines[1], 110, fg, "#fff", 8, maxw=740)
    return svg(w, h, body)


def medal(top, bottom, ring="#ffd600", inner="#e53935", fg="#fff"):
    """Medalie rotunda cu panglici si stea."""
    w, h = 700, 820
    body = '<polygon points="230,520 160,800 260,740 330,800 360,560" fill="#1e88e5" stroke="#1a1a1a" stroke-width="10" stroke-linejoin="round"/>\n'
    body += '<polygon points="470,520 540,800 440,740 370,800 340,560" fill="#1e88e5" stroke="#1a1a1a" stroke-width="10" stroke-linejoin="round"/>\n'
    body += f'<circle cx="350" cy="340" r="310" fill="{ring}" stroke="#1a1a1a" stroke-width="14"/>\n'
    body += f'<circle cx="350" cy="340" r="250" fill="{inner}" stroke="#1a1a1a" stroke-width="8"/>\n'
    body += f'<polygon points="{star_points(350, 155, 60, 26, 5)}" fill="{ring}" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"/>\n'
    body += text(350, 300, top, 120, fg, "#1a1a1a", 12, maxw=400)
    body += text(350, 430, bottom, 100, fg, "#1a1a1a", 10, maxw=420)
    return svg(w, h, body)


def button(label, icon, bg="#e53935"):
    """Buton rotunjit (ca pe YouTube) cu o iconita in stanga."""
    w, h = 1000, 300
    body = f'<rect x="30" y="40" width="940" height="220" rx="110" fill="{bg}" stroke="#fff" stroke-width="12"/>\n'
    body += f'<rect x="30" y="40" width="940" height="220" rx="110" fill="none" stroke="#1a1a1a" stroke-width="4"/>\n'
    body += '<circle cx="150" cy="150" r="82" fill="#fff"/>\n'
    if icon == "bell":
        body += ('<path d="M150 92 Q108 92 106 140 V178 L92 196 H208 L194 178 V140 Q192 92 150 92 Z" fill="#1a1a1a"/>'
                 '<circle cx="150" cy="206" r="14" fill="#1a1a1a"/>\n')
    elif icon == "play":
        body += f'<polygon points="125,105 125,195 200,150" fill="{bg}"/>\n'
    elif icon == "heart":
        body += ('<path d="M150 205 L95 150 Q72 120 98 98 Q125 80 150 110 Q175 80 202 98 Q228 120 205 150 Z" '
                 f'fill="{bg}"/>\n')
    body += text(595, 150, label, 110, "#fff", "#1a1a1a", 10, maxw=660)
    return svg(w, h, body)


def stack(top, big, color, top_color="#fff", with_stars=False, with_ball=False):
    """Doua randuri: unul mic sus si unul urias dedesubt, cu umbra."""
    w, h = 900, 520
    body = ""
    if with_stars:
        for cx, cy, r in [(110, 110, 55), (800, 90, 45), (820, 420, 38)]:
            body += f'<polygon points="{star_points(cx, cy, r, r * 0.45, 5)}" fill="#ffd600" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"/>\n'
    if with_ball:
        body += ball(70, 330, 0.22)
    body += text(450, 130, top, 110, top_color, "#1a1a1a", 12, maxw=640)
    body += text(458, 338, big, 230, "#1a1a1a", "#1a1a1a", 22, maxw=760)  # umbra
    body += text(450, 330, big, 230, color, "#1a1a1a", 22, maxw=760)
    return svg(w, h, f'<g transform="rotate(-5 450 260)">\n{body}</g>', ball=with_ball)


def goal_word(word, color="#ffd600", sub=None, sub_bg="#e53935"):
    """Un cuvant urias (ca GOOOL!) cu minge in dreapta si, optional, o banda mica dedesubt."""
    w, h = 980, 450
    body = text(410, 170, word, 200, color, "#1a1a1a", 22, maxw=720)
    if sub:
        body += f'<rect x="230" y="300" width="360" height="90" rx="45" fill="{sub_bg}" stroke="#fff" stroke-width="7"/>\n'
        body += text(410, 345, sub, 66, "#fff", "#1a1a1a", 6, maxw=320)
    return svg(w, h, f'<g transform="rotate(-6 450 225)">\n{body}</g>\n' + ball(720, 195, 0.31), ball=True)


# ---------- stickerele: (fisier, nume, limba, svg) ----------

STICKERS = [
    # romana
    ("7-ce-gol", "Ce gol!", "ro", burst(["CE GOL!"], "#ffd600", "#e53935", with_ball=True)),
    ("8-super-sut", "Super șut!", "ro", banner("SUPER ŞUT!", None, "#ff6d00", with_ball=True)),
    ("9-ce-parada", "Ce paradă!", "ro", stack("CE", "PARADĂ!", "#29b6f6")),
    ("10-dribling", "Dribling de vis", "ro", banner("DRIBLING", "DE VIS", "#8e24aa")),
    ("11-nu-se-poate", "Nu se poate!", "ro", bubble(["NU SE POATE!"])),
    ("12-omul-meciului", "Omul meciului", "ro", medal("OMUL", "MECIULUI")),
    ("13-hai-echipa", "Hai, echipa!", "ro", banner("HAI, ECHIPA!", None, "#2e9e48", with_ball=True)),
    ("14-pana-la-final", "Urmărește până la final", "ro", bubble(["URMĂREŞTE", "PÂNĂ LA FINAL"], bg="#ffd600")),
    ("15-like-distribuie", "Like și distribuie", "ro", button("LIKE & DISTRIBUIE", "heart")),
    ("16-partea-2", "Partea 2", "ro", button("PARTEA 2", "play", bg="#1e88e5")),
    ("17-gol-de-aur", "Gol de aur", "ro", medal("GOL", "DE AUR", ring="#ffd600", inner="#1a1a1a", fg="#ffd600")),
    # engleza
    ("18-what-a-goal", "What a goal!", "en", burst(["WHAT A", "GOAL!"], "#e53935", "#ffd600", with_ball=True)),
    ("19-top-bins", "Top bins!", "en", banner("TOP BINS!", "BOOM", "#e53935", with_ball=True)),
    ("20-nutmeg", "Nutmeg!", "en", bubble(["NUTMEG!"])),
    ("21-skills", "Skills", "en", stack("SHOW SOME", "SKILLS", "#00e5ff", with_stars=True)),
    ("22-game-day", "Game day", "en", banner("GAME DAY", "LET'S PLAY", "#1565c0", with_ball=True)),
    ("23-what-a-save", "What a save!", "en", stack("WHAT A", "SAVE!", "#ffd600", with_ball=True)),
    ("24-lets-go", "Let's go!", "en", burst(["LET'S", "GO!"], "#00c853", "#fff", outline="#1a1a1a")),
    ("25-man-of-the-match", "Man of the match", "en", medal("MAN OF", "THE MATCH")),
    ("26-wait-for-it", "Wait for it…", "en", bubble(["WAIT FOR IT…"], bg="#ffd600")),
    ("27-subscribe", "Subscribe", "en", button("SUBSCRIBE", "bell")),
    ("28-new-video", "New video", "en", button("NEW VIDEO", "play", bg="#1e88e5")),
    ("29-hat-trick", "Hat-trick", "en", stack("IT'S A", "HAT-TRICK", "#ff6d00", with_stars=True)),
    ("30-no-way", "No way!", "en", bubble(["NO WAY!"])),
    ("31-like-share", "Like & share", "en", button("LIKE & SHARE", "heart")),
    # engleza - setul 2 (GOOOAL si altele)
    ("32-goooal", "GOOOAL!", "en", goal_word("GOOOAL!")),
    ("33-goooal-what-a-strike", "GOOOAL! What a strike", "en", goal_word("GOOOAL!", "#fff", sub="WHAT A STRIKE")),
    ("34-goooal-burst", "GOOOAL! (explozie)", "en", burst(["GOOOAL!"], "#ffd600", "#e53935", with_ball=True)),
    ("35-goal-of-the-season", "Goal of the season", "en", medal("GOAL OF", "THE SEASON", ring="#ffd600", inner="#1a1a1a", fg="#ffd600")),
    ("36-screamer", "Screamer!", "en", burst(["SCREAMER!"], "#ff6d00", "#fff", outline="#1a1a1a")),
    ("37-banger", "Banger!", "en", stack("WHAT A", "BANGER!", "#ff1744", with_stars=True)),
    ("38-free-kick", "Free kick", "en", banner("FREE KICK", "MAGIC", "#2e9e48", with_ball=True)),
    ("39-penalty", "Penalty!", "en", banner("PENALTY!", None, "#e53935", with_ball=True)),
    ("40-bicycle-kick", "Bicycle kick", "en", stack("BICYCLE", "KICK!", "#00e5ff", with_ball=True)),
    ("41-offside", "Offside?!", "en", bubble(["OFFSIDE?!"], bg="#ffd600")),
    ("42-clean-sheet", "Clean sheet", "en", medal("CLEAN", "SHEET", inner="#1e88e5")),
    ("43-champions", "Champions", "en", stack("WE ARE", "CHAMPIONS", "#ffd600", with_stars=True)),
    ("44-legend", "Legend", "en", medal("TRUE", "LEGEND", inner="#8e24aa")),
    ("45-watch-this", "Watch this!", "en", bubble(["WATCH THIS!"])),
    ("46-one-more-time", "One more time", "en", bubble(["ONE MORE", "TIME!"], bg="#00e5ff")),
    ("47-top-5-goals", "Top 5 goals", "en", button("TOP 5 GOALS", "play", bg="#ff6d00")),
    ("48-follow-for-more", "Follow for more", "en", button("FOLLOW FOR MORE", "heart", bg="#8e24aa")),
    ("49-crazy-skills", "Crazy skills", "en", banner("CRAZY SKILLS", "WOW", "#1a1a1a", fg="#ffd600", sub_bg="#e53935", sub_fg="#fff")),
    # romana - setul 2
    ("50-goool", "GOOOL!", "ro", goal_word("GOOOL!")),
    ("51-golazo", "GOLAZO!", "ro", burst(["GOLAZO!"], "#00c853", "#ffd600", with_ball=True)),
    ("52-lovitura-libera", "Lovitură liberă", "ro", banner("LOVITURĂ LIBERĂ", None, "#2e9e48", with_ball=True)),
    ("53-penalty-ro", "Penalty! (RO)", "ro", stack("E", "PENALTY!", "#ff1744")),
    ("54-ofsaid", "Ofsaid?!", "ro", bubble(["OFSAID?!"], bg="#ffd600")),
    ("55-campionii", "Campionii", "ro", stack("SUNTEM", "CAMPIONII", "#ffd600", with_stars=True)),
    ("56-legenda", "Legendă", "ro", medal("O", "LEGENDĂ", inner="#8e24aa")),
    ("57-uite-asta", "Uite asta!", "ro", bubble(["UITE ASTA!"])),
]

if __name__ == "__main__":
    for stem, _, _, content in STICKERS:
        (OUT / f"{stem}.svg").write_text(content, encoding="utf-8")
    print(f"{len(STICKERS)} SVG-uri scrise in {OUT}")
