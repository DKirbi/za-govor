"""Pixel sprites for the literary heroes, using the journey's pixel grid."""


def literary(kind, frame):
    from art_extra import Cv, SK, WH, legs, face
    c = Cv(48)
    colors = {
        'crtomir': ('#874e40', '#57382e', '#c19c60'),
        'bogomila': ('#75a69a', '#e3d6b3', '#d2ad64'),
        'kekec': ('#b58b42', '#775238', '#b74937'),
        'lambergar': ('#879bad', '#435a78', '#d3b369'),
    }
    main, dark, trim = colors[kind]
    c.p([(13, 20), (8, 39), (16, 40), (19, 22)], dark)
    legs(c, dark, '#65462e')
    c.r(13, 21, 29, 35, main)
    c.r(13, 32, 29, 33, trim)
    c.r(10, 23, 13, 30, main)
    c.r(10, 30, 13, 32, SK)
    if kind == 'bogomila':
        c.p([(14, 33), (28, 33), (32, 42), (10, 42)], main)
    c.e(14, 6, 28, 20, SK)
    c.r(13, 8, 15, 18, dark)
    c.r(26, 8, 28, 17, dark)
    if kind == 'lambergar':
        c.p([(13, 11), (15, 5), (21, 2), (28, 6), (29, 11)], main)
        c.r(19, 2, 22, 4, trim)
    elif kind == 'kekec':
        c.e(9, 5, 33, 10, trim)
        c.p([(15, 6), (17, 1), (26, 1), (28, 6)], main)
    else:
        c.r(14, 6, 27, 8, trim)
        if kind == 'bogomila':
            c.dots([(15, 5), (19, 4), (23, 5), (26, 4)], main)
    face(c)
    x = 33 if not frame else 37
    c.l([(28, 23), (x, 26 if not frame else 19)], main, 4)
    c.r(x - 1, 24 if not frame else 17, x + 1, 27 if not frame else 20, SK)
    if kind == 'bogomila':
        c.e(x - 2, 24 if not frame else 13, x + 4, 29 if not frame else 18, '#70b9c9')
    elif kind == 'kekec':
        c.l([(x, 25 if not frame else 18), (x + 5, 20 if not frame else 13)], trim, 2)
    else:
        c.p([(4, 23), (12, 23), (12, 33), (8, 38), (4, 33)], main)
        c.l([(8, 25), (8, 34)], trim, 2)
        c.l([(x, 25 if not frame else 18), (x + 3, 10) if not frame else (46, 9)], WH, 2)
    return c.outline()


def literary_heroes():
    return {name: (lambda frame, name=name: literary(name, frame))
            for name in ('crtomir', 'bogomila', 'kekec', 'lambergar')}
