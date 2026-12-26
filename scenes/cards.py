"""WhatsApp picture backgrounds, one per game: the game on a phone beside its own gift.
   python3 scenes/cards.py  ->  lib/card/play-<game>.jpg   (Crane Call keeps lib/card/play.jpg)
   A new game needs public/site/play/<game>.webp and g-<game>.webp, a line in GAMES, and its slug in lib/card/games.ts."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = os.path.join(R, 'public/site/play/')
W, H, S = 1200, 630, 3          # the phone is drawn at 3x, then turned and reduced
SW, SH = 262, 540               # phone screen
# gift height, gift centre x, gift top, where to crop a wide screen (0 left .. 1 right)
GAMES = {'brim': (610, 1015, 12, .5), 'climb': (610, 1015, 12, .5), 'line': (570, 1018, 30, .5), 'land': (500, 1018, 62, .5),
         'rally': (590, 1018, 20, .5), 'time': (600, 1018, 14, .5), 'cafe': (590, 1018, 18, .5), 'farm': (590, 1018, 16, .35), 'trail': (590, 1030, 20, .5)}


def base():
    y, x = np.mgrid[0:H, 0:W].astype('f4')
    glow = np.exp(-(((x - 640) / 380) ** 2 + ((y - 330) / 420) ** 2))[..., None]
    a = np.array([8, 5, 18], 'f4') + glow * np.array([36, 18, 72], 'f4')
    a += (np.array([10, 5, 12], 'f4') - a) * np.clip((x - 800) / 110, 0, 1)[..., None]   # the gift photos' own dark
    a += np.random.default_rng(1).uniform(-.7, .7, a.shape)       # no banding
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def screen(g, at):
    if g == 'land':
        im = Image.open(os.path.join(R, 'scenes/land-screen.png')).convert('RGB')
        # the hidden chameleon is never in a picture: cover it with the ground just beside it
        box = (322, 1326, 400, 1376)
        m = Image.new('L', (78, 50), 0); ImageDraw.Draw(m).rounded_rectangle((8, 8, 70, 42), 12, fill=255)
        im.paste(im.crop((box[0] + 82, box[1], box[2] + 82, box[3])), box[:2], m.filter(ImageFilter.GaussianBlur(4)))
    else:
        im = Image.open(P + g + '.webp').convert('RGB')
    w, h = SW * S, SH * S
    if g == 'time':                                               # a square maze: keep all of it
        out = Image.new('RGB', (w, h), (9, 5, 26)); k = (w - 36) / im.width
        im = im.resize((w - 36, int(im.height * k)), Image.LANCZOS); out.paste(im, (18, (h - im.height) // 2)); return out
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = round((im.width - w) * at); y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def phone(g, at):
    b = 9 * S; w, h = SW * S + 2 * b, SH * S + 2 * b
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 46 * S, fill=(13, 8, 24, 255), outline=(104, 92, 128, 255), width=2 * S)
    m = Image.new('L', (SW * S, SH * S), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, SW * S - 1, SH * S - 1), 38 * S, fill=255)
    im.paste(screen(g, at), (b, b), m)
    im = im.rotate(5, Image.BICUBIC, expand=True)
    return im.resize((im.width // S, im.height // S), Image.LANCZOS)


def card(g):
    gh, cx, top, at = GAMES[g]
    out = base()
    gift = Image.open(P + 'g-' + g + '.webp').convert('RGB'); gw = round(gift.width * gh / gift.height)
    gift = gift.resize((gw, gh), Image.LANCZOS)
    y, x = np.mgrid[0:gh, 0:gw].astype('f4')                      # soft edges, so the photo melts into the night
    e = np.clip(np.minimum(x, gw - 1 - x) / (gw * .13), 0, 1) * np.clip(np.minimum(y + (30 if top < 40 else 0), gh - 1 - y) / (gh * .12), 0, 1)
    e = (e * e * (3 - 2 * e) * 255).astype('uint8')
    out.paste(gift, (cx - gw // 2, top), Image.fromarray(e))
    ph = phone(g, at); px, py = 688 - ph.width // 2, 316 - ph.height // 2
    sh = Image.new('L', (W, H), 0); sh.paste(ph.getchannel('A'), (px + 8, py + 16))
    out.paste((3, 1, 9), (0, 0), sh.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .7)))
    out.paste(ph, (px, py), ph)
    logo = Image.open(P + 'logo.webp').convert('RGBA'); logo = logo.resize((180, round(180 * logo.height / logo.width)), Image.LANCZOS)
    out.paste(logo, (60, 47), logo)
    out.save(os.path.join(R, 'lib/card/play-' + g + '.jpg'), quality=88, subsampling=0)


for g in GAMES: card(g)
