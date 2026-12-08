"""Bake the soft, wonky Fraunces used for headings into one small font file.

    python3 scripts/fraunces-soft.py <fraunces-latin-full-normal.woff2>

The input is @fontsource-variable/fraunces's "full" latin file (axes: wght,
opsz, SOFT, WONK; ~120 KB). We pin SOFT=100 (rounded terminals), WONK=1 (the
leaning n/m/h) and opsz=48 (display size), and keep wght 300-600 variable, so
the site gets the cute look without per-element font-variation-settings and
at about a third of the size. Output: src/assets/fonts/fraunces-soft-latin.woff2
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

font = TTFont(sys.argv[1])
font = instancer.instantiateVariableFont(
    font, {"SOFT": 100, "WONK": 1, "opsz": 48, "wght": (300, 600)}
)
font.flavor = "woff2"
font.save("src/assets/fonts/fraunces-soft-latin.woff2")
