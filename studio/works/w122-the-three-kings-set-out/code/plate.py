"""The Three Kings Set Out: Christmas evening 2026 over Rosita, east, 8:00 pm MST, as a plate in gold on ultramarine.
Each bright star carries the year its light set out (2026.98 minus its distance in light years, from the
Hipparcos parallax in the HYG catalogue). Positions from PyEphem for the minute. usage: plate.py W H out.png"""
import sys, json, math, numpy as np, cairocffi as cairo, cv2, ephem
def draw(W, H, cut=None, moon_on=True, counter=None):
    S = W / 2048.0
    stars = json.load(open('sky.json'))
    # observer and moon, for the minute
    obs = ephem.Observer(); obs.lat = '38.10'; obs.lon = '-105.33'; obs.elevation = 2700; obs.pressure = 0
    obs.date = ephem.Date('2026/12/26 03:00:00')
    moon = ephem.Moon(obs); m_alt, m_az = math.degrees(moon.alt), math.degrees(moon.az)
    moon_sec = moon.earth_distance * 149597870.7 / 299792.458
    # stereographic projection centred east-southeast
    AZ0, ALT0, SCALE = 99.0, 31.0, W / 1.30
    def proj(alt, az):
        a, z = math.radians(alt), math.radians(az); a0, z0 = math.radians(ALT0), math.radians(AZ0)
        cosc = math.sin(a0) * math.sin(a) + math.cos(a0) * math.cos(a) * math.cos(z - z0)
        k = 2 / (1 + cosc)
        x = k * math.cos(a) * math.sin(z - z0)
        y = k * (math.cos(a0) * math.sin(a) - math.sin(a0) * math.cos(a) * math.cos(z - z0))
        return W / 2 + x * SCALE * 0.5, H * 0.50 - y * SCALE * 0.5
    HOR = proj(0, AZ0)[1]
    rng = np.random.default_rng(1225)
    # ground: ultramarine laid in washes, with pigment grain (a chosen texture, not a paint model)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.array([92, 38, 18], np.float32) / 255            # BGR ultramarine, deep
    top = np.array([70, 24, 10], np.float32) / 255
    t = np.clip(yy / HOR, 0, 1)[..., None]
    img = top * (1 - t) + base * t
    blot = cv2.resize(rng.random((H // 24 + 1, W // 24 + 1)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    grain = rng.normal(0, 1, (H, W)).astype(np.float32)
    img *= (0.88 + 0.16 * blot)[..., None]; img *= (1 + 0.05 * grain)[..., None]
    # the moon's glow, low in the east-northeast (moonlight washes out the faint stars near it)
    mx, my = proj(m_alt, m_az)
    r2 = ((xx - mx) ** 2 + (yy - my) ** 2) / (W * 0.16) ** 2
    if moon_on: img += (np.exp(-r2) * 0.22)[..., None] * np.array([0.75, 0.80, 0.85], np.float32)
    # below the horizon: the band for the timeline, darker
    img[int(HOR):] *= 0.42
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())
    arr[..., :3] = np.clip(img * 255, 0, 255).astype(np.uint8); arr[..., 3] = 255
    surf.mark_dirty()
    cx = cairo.Context(surf)
    GOLD = (0.86, 0.70, 0.36); GOLD_HI = (1.0, 0.90, 0.62); CREAM = (0.93, 0.89, 0.78)
    def gilt(x, y, r):
        g = cairo.RadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r)
        g.add_color_stop_rgb(0, *GOLD_HI); g.add_color_stop_rgb(0.6, *GOLD); g.add_color_stop_rgb(1, 0.55, 0.40, 0.18)
        cx.set_source(g); cx.arc(x, y, r, 0, 2 * math.pi); cx.fill()
    def rays(x, y, r, n=8):
        cx.set_source_rgba(*GOLD, 0.55); cx.set_line_width(max(0.8, r * 0.16))
        for i in range(n):
            a = i * math.pi * 2 / n + math.pi / 8; L = r * (2.6 if i % 2 == 0 else 1.7)
            cx.move_to(x + math.cos(a) * r * 1.2, y + math.sin(a) * r * 1.2); cx.line_to(x + math.cos(a) * L, y + math.sin(a) * L); cx.stroke()
    def text(s, x, y, size, rgb=GOLD, italic=False, align='left', alpha=1.0, face='IM FELL English'):
        cx.select_font_face(face, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
        cx.set_font_size(size * S); e = cx.text_extents(s); ew = e[4]
        dx = {'left': 0, 'centre': -ew / 2, 'right': -ew}[align]
        cx.set_source_rgba(*rgb, alpha); cx.move_to(x + dx, y); cx.show_text(s); return e
    def yearstr(y):
        y = round(y)
        return f'{-y + 1} BC' if y <= 0 else (f'AD {y}' if y < 1000 else f'{y}')
    # moonlight hides faint stars near the moon: a simple limit, brighter close to the moon (chosen rule)
    drawn = []
    for s_ in stars:
        x, y = proj(s_['alt'], s_['az'])
        if not (0 <= x < W and 0 <= y < HOR - 2): continue
        if cut is not None and (s_['ly'] is None or 2026.98 - s_['ly'] > cut): continue
        dm = math.hypot(x - mx, y - my) / W
        lim = 4.3 - 1.6 * math.exp(-(dm / 0.18) ** 2)
        if s_['mag'] > lim: continue
        r = (2.9 - 0.55 * s_['mag']) * S * 1.6
        r = max(1.1 * S, r)
        if s_['mag'] < 1.0: rays(x, y, r)
        gilt(x, y, r); drawn.append((s_, x, y, r))
    # the moon: a gilded disc, a little short of full
    mr = 24 * S
    if moon_on:
        gilt(mx, my, mr)
        cx.set_source_rgba(0.35, 0.22, 0.10, 0.35); cx.arc(mx + mr * 0.62, my - mr * 0.05, mr * 0.9, -1.2, 1.2); cx.fill()
    # labels: the year the light set out
    LAB = {'Sirius': (16, 4), 'Procyon': (16, 4), 'Capella': (18, 4), 'Aldebaran': (18, 4), 'Pollux': (16, 4), 'Castor': (16, -30),
           'Betelgeuse': (18, 34), 'Rigel': (18, 4), 'Bellatrix': (16, 4), 'Arneb': (16, 4), 'Alcyone': (16, 4)}
    LEFT = ('Betelgeuse', 'Castor', 'Pollux', 'Capella')
    KINGS = {'Mintaka', 'Alnilam', 'Alnitak'}
    labelled = []
    for s_, x, y, r in drawn:
        n = s_['name']
        if not n or s_['ly'] is None: continue
        yr = 2026.98 - s_['ly']
        if n in KINGS:
            labelled.append((n, yr)); continue
        if n in LAB:
            dx, dy = LAB[n]
            if n in LEFT:
                text(n, x - 14 * S - r, y + dy * S, 27, CREAM, italic=True, alpha=0.9, align='right')
                text(yearstr(yr), x - 14 * S - r, y + dy * S + 38 * S, 36, GOLD_HI, align='right')
            else:
                text(n, x + dx * S + r, y + dy * S, 27, CREAM, italic=True, alpha=0.9)
                text(yearstr(yr), x + dx * S + r, y + dy * S + 38 * S, 36, GOLD_HI)
            labelled.append((n, yr))
    if moon_on:
        text('the Moon', mx - mr - 16 * S, my - 8 * S, 27, CREAM, italic=True, alpha=0.9, align='right')
        text(f'{moon_sec:.1f} seconds ago', mx - mr - 16 * S, my + 30 * S, 36, GOLD_HI, align='right')
    # the Three Kings: stacked callouts with fine leader lines, to the left of the belt
    kall = sorted([(s_, *proj(s_['alt'], s_['az'])) for s_ in stars if s_['name'] in KINGS], key=lambda t_: t_[2])
    slot = {t_[0]['name']: i for i, t_ in enumerate(kall)}
    kx = sorted([d_ for d_ in drawn if d_[0]['name'] in KINGS], key=lambda d_: d_[2])
    if kx:
        lx = min(t_[1] for t_ in kall) - 250 * S; ly0 = (kall[0][2] + kall[-1][2]) / 2 - 330 * S
        text('the Three Kings', lx - 10 * S, ly0 - 100 * S, 38, CREAM, italic=True, align='right')
        for (s_, x, y, r) in kx:
            yy_ = ly0 + slot[s_['name']] * 100 * S; yr = 2026.98 - s_['ly']
            cx.set_source_rgba(*GOLD, 0.7); cx.set_line_width(1.6 * S)
            cx.move_to(lx + 8 * S, yy_ - 10 * S); cx.line_to(x - r - 6 * S, y); cx.stroke()
            text(s_['name'], lx - 10 * S, yy_ - 30 * S, 28, CREAM, italic=True, align='right', alpha=0.95)
            text('set out ' + yearstr(yr), lx - 10 * S, yy_ + 14 * S, 42, GOLD_HI, align='right')
        if len(kx) == 3:
            yb = ly0 + 2 * 100 * S + 62 * S
            text('by the catalogue; later estimates say', lx - 10 * S, yb, 23, CREAM, italic=True, align='right', alpha=0.8)
            text('all three set out together, around 800', lx - 10 * S, yb + 30 * S, 23, CREAM, italic=True, align='right', alpha=0.8)
    # horizon
    cx.set_source_rgba(*GOLD, 0.6); cx.set_line_width(1.2 * S); cx.move_to(0, HOR); cx.line_to(W, HOR); cx.stroke()
    for azl in (60, 90, 120, 150):
        hx = proj(0, azl)[0]
        if 0 < hx < W:
            text({60: 'ENE', 90: 'E', 120: 'ESE', 150: 'SSE'}[azl], hx, HOR + 30 * S, 22, GOLD, align='centre', alpha=0.85)
    # timeline: when tonight's light set out
    T0, T1 = -300, 2030
    ty = HOR + (H - HOR) * 0.52
    tx = lambda yr: 90 * S + (yr - T0) / (T1 - T0) * (W - 180 * S)
    cx.set_source_rgba(*GOLD, 0.8); cx.set_line_width(2.0 * S); cx.move_to(tx(T0), ty); cx.line_to(tx(T1), ty); cx.stroke()
    for yr in range(-200, 2001, 400):
        p = yr + 1 if yr < 0 else (1 if yr == 0 else yr)          # 200 BC is astronomical year -199
        cx.set_line_width(1.6 * S); cx.move_to(tx(p), ty - 7 * S); cx.line_to(tx(p), ty + 7 * S); cx.stroke()
        if yr: text(f'{-yr} BC' if yr < 0 else str(yr), tx(p), ty + 40 * S, 24, GOLD, align='centre', alpha=0.85)
    cx.set_source_rgba(*GOLD_HI, 0.95); cx.set_line_width(1.6 * S); cx.move_to(tx(1), ty - 10 * S); cx.line_to(tx(1), ty + 62 * S); cx.stroke()
    text('the calendar\u2019s year 1', tx(1) + 12 * S, ty + 66 * S, 24, GOLD_HI, italic=True)
    for n, yr in labelled:
        big = n in KINGS
        cx.set_source_rgba(*(GOLD_HI if big else GOLD), 1 if big else 0.75)
        cx.arc(tx(yr), ty, (7 if big else 4.5) * S, 0, 2 * math.pi); cx.fill()
    text('when tonight\u2019s light set out', tx(T0), ty - 40 * S, 28, CREAM, italic=True, alpha=0.95)
    for n, up in (('the middle King', 22),):
        yr = [v for k, v in labelled if k == 'Alnilam']
        if yr: text(n, tx(yr[0]) + 14 * S, ty - up * S, 24, CREAM, italic=True, alpha=0.95)
    text('Christmas evening, 25 December 2026, 8 pm, looking east from Rosita', W - 60 * S, H - 30 * S, 24, CREAM, italic=True, align='right', alpha=0.85)
    if counter: text(counter, 60 * S, 110 * S, 80, GOLD_HI)
    surf.flush()
    out = np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., :3].copy()
    return out, dict(labelled=labelled, moon_seconds=moon_sec, moon_alt_az=[m_alt, m_az], drawn=len(drawn))


if __name__ == '__main__':
    W, H, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    out, meta = draw(W, H)
    cv2.imwrite(OUT, out); json.dump(meta, open('plate_meta.json', 'w'))
    print('drawn', meta['drawn'], 'labelled', len(meta['labelled']), 'moon', round(meta['moon_seconds'], 2), 's')
