#!/usr/bin/env python3
"""NV01 STT4 Tap2 gate1-2: generate 20 engine scenes (105s, hook 3s, max shot 6s).
Background art reused from Tap1 gate scenes (same village/characters continuity);
bell/footprints/book/scarf props drawn here. No `opacity` attr (fill-opacity only)
to avoid CLI raster OPACITY_PAD slowdown found in STT6/Tap1."""
import json, glob, os, copy

ROOT = os.path.dirname(os.path.abspath(__file__))
TAP1 = os.path.join(ROOT, '..', '1-lang-thua-mot-nguoi', 'scenes')
bgs, palettes = [], {}
for f in sorted(glob.glob(os.path.join(TAP1, '*.json'))):
    d = json.load(open(f))
    bgs.append([l for l in d['layers'] if l['id'] == 'bg'][0]['art'])
    for a in d['actors']:
        palettes.setdefault(a['id'], a['palette'])

def bell(x, y, s=1.0, crack=False, rings=True):
    crack_svg = '<path d="M30 -120 L10 -40 L45 30 L15 110" stroke="#0E0A06" stroke-width="7" fill="none"/>' if crack else ''
    ring_svg = ''.join(f'<path d="M{-190-i*55} {-40} a{190+i*55} {190+i*55} 0 0 1 {380+i*110} 0" stroke="#C9A84C" stroke-width="6" fill="none" stroke-opacity="{0.55-i*0.18}"/>' for i in range(3)) if rings else ''
    return (f'<g transform="translate({x} {y}) scale({s})">{ring_svg}'
            '<rect x="-300" y="-330" width="600" height="42" rx="10" fill="#3A2616"/>'
            '<rect x="-26" y="-330" width="52" height="90" fill="#241811"/>'
            '<path d="M-150 150 Q-165 -60 -95 -170 Q-40 -245 0 -245 Q40 -245 95 -170 Q165 -60 150 150 Q75 185 0 185 Q-75 185 -150 150Z" fill="#6A5630"/>'
            '<path d="M-150 150 Q-165 -60 -95 -170 Q-40 -245 0 -245 L0 185 Q-75 185 -150 150Z" fill="#8A743F"/>'
            '<rect x="-158" y="118" width="316" height="34" rx="14" fill="#4A3A20"/>'
            '<circle cx="0" cy="-20" r="34" fill="#4A3A20"/><circle cx="0" cy="-20" r="20" fill="#8A743F"/>'
            f'{crack_svg}'
            '<path d="M0 185 L0 430" stroke="#8A6D3B" stroke-width="10"/>'
            '<circle cx="0" cy="445" r="16" fill="#5A3A22"/></g>')

def footprints(cx, cy):
    pts = [(-260,60,-30),(-150,110,-15),(-20,130,0),(110,110,15),(220,55,30),(250,-30,55)]
    return ''.join(f'<g transform="translate({cx+dx} {cy+dy}) rotate({r})"><ellipse cx="0" cy="0" rx="26" ry="48" fill="#9FC4D8" fill-opacity="0.5"/><ellipse cx="0" cy="62" rx="20" ry="24" fill="#9FC4D8" fill-opacity="0.45"/></g>' for dx,dy,r in pts)

def lamp(x, y, lit=True):
    flame = '<ellipse cx="0" cy="-58" rx="16" ry="34" fill="#F5D98B"/><circle cx="0" cy="-58" r="70" fill="#F5D98B" fill-opacity="0.18"/>' if lit else '<path d="M0 -70 q14 -40 -6 -70" stroke="#DCE6EC" stroke-width="6" fill="none" stroke-opacity="0.5"/>'
    return f'<g transform="translate({x} {y})">{flame}<path d="M-42 0 h84 l-16 26 h-52Z" fill="#2A1C12"/><rect x="-6" y="26" width="12" height="90" fill="#2A1C12"/></g>'

def book(x, y, text=''):
    t = f'<text x="0" y="10" font-family="serif" font-size="44" fill="#A63A2E" text-anchor="middle">{text}</text>' if text else ''
    return (f'<g transform="translate({x} {y})"><path d="M-300 -120 Q-150 -165 0 -120 Q150 -165 300 -120 L300 150 Q150 105 0 150 Q-150 105 -300 150Z" fill="#E8E2D0"/>'
            '<path d="M0 -120 L0 150" stroke="#B8AE96" stroke-width="6"/>'
            '<ellipse cx="120" cy="60" rx="170" ry="80" fill="#5A7A8A" fill-opacity="0.35"/>'
            f'{t}</g>')

def scarf(x, y):
    return (f'<g transform="translate({x} {y})"><path d="M-280 60 Q-90 -70 90 10 Q240 75 300 -30 L320 90 Q120 190 -60 130 Q-230 80 -280 60Z" fill="#F2EEE2"/>'
            '<text x="10" y="75" font-family="serif" font-size="52" fill="#A63A2E" text-anchor="middle">Tí</text></g>')

def stranger(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="8" rx="120" ry="18" fill="#000" fill-opacity="0.35"/>'
            '<path d="M-95 0 Q-85 -330 -40 -470 Q0 -540 40 -470 Q85 -330 95 0Z" fill="#0C0F13"/>'
            '<ellipse cx="0" cy="-465" rx="52" ry="66" fill="#05070A"/></g>')

def overlay(text):
    return ('<rect x="60" y="52" width="960" height="216" rx="10" fill="#0C1218" fill-opacity="0.8"/>'
            '<rect x="60" y="52" width="960" height="6" fill="#A63A2E"/>'
            f'<text x="540" y="185" font-family="Noto Serif, DejaVu Serif, serif" font-size="64" fill="#E8E2D0" text-anchor="middle">{text}</text>')

# shot: (dur, overlay, bg_idx, actors[(id,x,scale,flip)], props_svg, dawn)
SHOTS = [
 (3, 'Chuông tự kêu', 0, [], bell(540, 780, 1.55), False),
 (5, 'Không ai dám gõ sau giờ Hợi', 2, [('bacmo',430,1.3,False)], bell(760,700,0.95)+lamp(250,1250), False),
 (5, 'Đình vắng, không một bóng người', 0, [], bell(540,720,1.05)+lamp(180,1280)+lamp(900,1280), False),
 (5, 'Dấu chân ướt quanh chuông', 2, [], bell(540,650,0.95)+footprints(540,1150), False),
 (5, 'Dấu chân dừng sau lưng bác mõ', 2, [('bacmo',430,1.35,False)], bell(800,680,0.85)+footprints(560,1220), False),
 (5, 'Ai đang gọi chuông?', 5, [('ti',540,1.1,False)], bell(850,660,0.8), False),
 (6, 'Chuông đang gọi tên', 4, [('ba',400,1.45,False),('ti',700,1.05,True)], bell(880,640,0.75), False),
 (5, 'Tiếng chuông thứ hai', 0, [], bell(540,780,1.55), False),
 (5, 'Đèn dầu tắt hết', 0, [('bacmo',300,1.25,False),('ti',760,1.05,True)], bell(540,700,0.95)+lamp(180,1280,False)+lamp(900,1280,False), False),
 (6, 'Mỗi người nghe một tên', 5, [('dan1',300,1.3,True),('ti',560,1.05,False),('bacmo',800,1.3,False)], bell(540,620,0.7), False),
 (5, 'Ông đồ mở sổ làng', 0, [('ongdo',540,1.15,False)], book(540,1280), False),
 (6, 'Không được trả lời', 0, [], book(540,900,'Không được trả lời'), False),
 (5, 'Tiếng chuông thứ ba', 0, [('ti',540,1.25,False)], bell(540,600,1.1), False),
 (6, 'Ai vừa nghe tên mình?', 10, [], stranger(540,1400,1.25)+bell(880,640,0.7), False),
 (5, 'Tí suýt đáp', 7, [('ti',540,1.3,False)], stranger(880,1400,0.95), False),
 (5, 'Bà Cả bịt miệng Tí', 13, [('ba',400,1.45,False),('ti',680,1.05,True)], '', False),
 (6, 'Sáng hôm sau, chuông nứt', 0, [], bell(540,760,1.45,crack=True,rings=False), True),
 (5, 'Khăn tang dưới chuông', 2, [], bell(540,620,1.0,rings=False)+scarf(540,1250), True),
 (6, 'Không được trả lời', 13, [('ti',400,1.05,False),('ba',700,1.45,True)], bell(880,620,0.7,rings=False)+scarf(430,1330), True),
 (6, 'Bạn có dám im lặng không?', 0, [], bell(400,720,1.0,rings=False)+stranger(860,1400,0.8), True),
]
assert sum(s[0] for s in SHOTS) == 105 and max(s[0] for s in SHOTS) <= 6 and SHOTS[0][0] == 3

seq = {"$schema": "../../../schemas/sequence.schema.json", "format": "toon-sequence", "version": 1,
       "width": 1080, "height": 1920, "fps": 30, "scenes": {}, "shots": []}
t = 0
for i, (dur, ov, bg, actors, props, dawn) in enumerate(SHOTS, 1):
    art = bgs[bg]
    if dawn:
        art = art.replace('#16202B', '#3A4A5A').replace('#24313E', '#6A7A84').replace('#10161D', '#2A343C')
    scene = {"$schema": "../../../../schemas/scene.schema.json", "format": "toon-scene", "version": 1,
             "width": 1080, "height": 1920, "fps": 30, "duration": dur,
             "background": "#10161D", "characters": {"pip": "../characters/pip.toon.json"},
             "world": {"gravity": [0, 2200], "ground": 1400, "walls": True},
             "layers": [{"id": "bg", "parallax": 0.35, "z": -100, "art": art},
                        {"id": "props", "parallax": 1.0, "z": 5, "art": props},
                        {"id": "overlay", "parallax": 0, "z": 100, "art": overlay(ov)}],
             "actors": [{"id": aid, "character": "pip", "x": x, "y": 1400, "scale": sc, "flip": fl,
                         "seed": aid, "palette": palettes[aid]} for aid, x, sc, fl in actors],
             "props": [],
             "script": [{"at": 0, "actor": a[0], "action": "play", "clip": "idle", "loop": True, "layer": -1, "fadeIn": 0} for a in actors]}
    name = f"shot{i:02d}.scene.json"
    json.dump(scene, open(os.path.join(ROOT, 'scenes', name), 'w'), ensure_ascii=False, indent=1)
    seq["scenes"][f"s{i:02d}"] = f"scenes/{name}"
    seq["shots"].append({"scene": f"s{i:02d}", "duration": dur, "transition": {"type": "cut", "duration": 0}})
    t += dur
json.dump(seq, open(os.path.join(ROOT, 'chuong-khong-ai-dam-go.sequence.json'), 'w'), ensure_ascii=False, indent=1)
print('shots', len(SHOTS), 'total', t, 'max', max(s[0] for s in SHOTS))
