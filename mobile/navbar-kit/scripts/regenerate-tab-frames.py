#!/usr/bin/env python3
"""Exporte des frames PNG Lordicon depuis des WebP animés.

Usage:
  python3 scripts/regenerate-tab-frames.py /chemin/vers/lordicon-home.webp home

Génère:
  assets/icons/tab/frames/{key}/00.png …
  assets/icons/tab/{key}.png (idle = dernière frame)
  Met à jour lib/tabIconFrames.ts
"""
from __future__ import annotations

import sys
from pathlib import Path

try:
    from PIL import Image, ImageSequence
except ImportError:
    print('pip install pillow')
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]


def to_template(rgba: Image.Image) -> Image.Image:
    out = rgba.copy()
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 16:
                px[x, y] = (0, 0, 0, a)
            else:
                px[x, y] = (0, 0, 0, 0)
    return out


def export_icon(webp: Path, key: str) -> None:
    im = Image.open(webp)
    frames = [to_template(f.convert('RGBA')) for f in ImageSequence.Iterator(im)]
    out_dir = ROOT / 'assets' / 'icons' / 'tab' / 'frames' / key
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob('*.png'):
        old.unlink()
    names: list[str] = []
    for i, frame in enumerate(frames):
        name = f'{i:02d}.png'
        frame.save(out_dir / name, optimize=True)
        names.append(name)
    idle = ROOT / 'assets' / 'icons' / 'tab' / f'{key}.png'
    frames[-1].save(idle, optimize=True)
    print(f'{key}: {len(names)} frames → {out_dir}')
    return key, names


def write_manifest(manifest: dict[str, list[str]]) -> None:
    ts = ROOT / 'lib' / 'tabIconFrames.ts'
    lines = [
        '// Généré — ne pas éditer à la main.',
        "export type TabIconKey = 'home' | 'calendar' | 'briefcase' | 'inbox';",
        '',
        'export const TAB_ICON_FRAMES: Record<TabIconKey, number[]> = {',
    ]
    for key in ['home', 'calendar', 'briefcase', 'inbox']:
        if key not in manifest:
            continue
        lines.append(f'  {key}: [')
        for name in manifest[key]:
            lines.append(
                f"    require('../assets/icons/tab/frames/{key}/{name}'),"
            )
        lines.append('  ],')
    lines.append('};')
    lines.append('')
    lines.append('export const FRAME_MS = 25;')
    ts.write_text('\n'.join(lines))
    print('wrote', ts)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    manifest: dict[str, list[str]] = {}
    key, names = export_icon(Path(sys.argv[1]), sys.argv[2])
    manifest[key] = names
    # merge existing keys from disk
    frames_root = ROOT / 'assets' / 'icons' / 'tab' / 'frames'
    for d in frames_root.iterdir():
        if d.is_dir():
            manifest[d.name] = sorted(p.name for p in d.glob('*.png'))
    write_manifest(manifest)
