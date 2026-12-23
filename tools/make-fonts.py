"""Cuts the two Baloo fonts down to the letters the project really uses.

    pip install fonttools brotli && python3 tools/make-fonts.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
text = open('src/words.js', encoding='utf8').read() + open('src/page.html', encoding='utf8').read() if os.path.exists('src/page.html') else open('src/words.js', encoding='utf8').read()
latin = ''.join(chr(c) for c in range(32, 127)) + '₹−×÷½¼¾⅓⅔·–—’‘“”…±√⅖⅕⅙⅜→←↑↻↵–'
deva = ''.join(sorted(set(c for c in text if '\u0900' <= c <= '\u097f'))) + '\u200d\u200c'
knda = ''.join(sorted(set(c for c in text if '\u0c80' <= c <= '\u0cff'))) + '\u200d\u200c।'
out = {}
for name, src, chars in (('Quilt', 'fonts/Baloo2.ttf', latin + deva), ('QuiltK', 'fonts/BalooTamma2.ttf', knda)):
    f = instancer.instantiateVariableFont(TTFont(src), {'wght': 750}, overlap=instancer.OverlapMode.KEEP_AND_DONT_SET_FLAGS)  # phones from 2017 refuse letters with the overlap flag
    o = subset.Options(); o.layout_features = ['*']; o.flavor = 'woff'; o.hinting = False; o.desubroutinize = True; o.name_IDs = [1, 2]
    s = subset.Subsetter(o); s.populate(text=chars); s.subset(f)
    f.flavor = 'woff'; p = 'fonts/' + name + '.woff'; f.save(p); print(name, os.path.getsize(p) // 1024, 'KB')
