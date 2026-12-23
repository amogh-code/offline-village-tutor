"""Turns the IMD monthly rainfall table (1901-2017, 36 regions) into src/rain-data.js.

    python3 tools/make-rain.py path/to/table.csv

Each month is a whole number of millimetres written as two printable characters.
Years with a missing month are left out."""
import csv, sys, json
ABC = ''.join(chr(c) for c in range(35, 127) if chr(c) not in '\\`$')  # 89 characters, safe in a JS string and in HTML
ABC = ABC.replace('<', '').replace('&', '').replace("'", '')
N = len(ABC)
M = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split()
FIX = {'Matathwada': 'Marathwada', 'Orissa': 'Odisha', 'Naga Mani Mizo Tripura': 'Nagaland, Manipur, Mizoram, Tripura',
       'Haryana Delhi & Chandigarh': 'Haryana and Delhi', 'Sub Himalayan West Bengal & Sikkim': 'North Bengal and Sikkim'}
rows, out, kept, gone = list(csv.DictReader(open(sys.argv[1]))), {}, 0, 0
for r in rows:
    try: v = [round(float(r[m])) for m in M]
    except ValueError: gone += 1; continue
    out.setdefault(FIX.get(r['SUBDIVISION'], r['SUBDIVISION'].replace('&', 'and')), {})[int(r['YEAR'])] = v; kept += 1
res = []
for name, ys in out.items():
    s = ''
    for y in range(1901, 2018):
        s += ''.join(ABC[x // N] + ABC[x % N] for x in ys[y]) if y in ys else '~~' * 12 if '~' not in ABC[-1] else '  ' * 12
    res.append([name, s])
open('src/rain-data.js', 'w').write('// Made by tools/make-rain.py from the India Meteorological Department table on data.gov.in. Do not edit.\n'
    'export var ABC = ' + json.dumps(ABC) + ';\nexport var RAIN = ' + json.dumps(res, separators=(',', ':')) + ';\n')
print(kept, 'years kept', gone, 'left out', N, 'characters')
