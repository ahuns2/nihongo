"""Builds data/dictionary.json from JMdict (jamdict-data on PyPI) and Kanjium pitch accents.
Usage: python3 -I build-dictionary.py jamdict.db accents.txt out.json"""
import json, sqlite3, sys
db, acc_path, out = sys.argv[1:4]
c = sqlite3.connect(db)
acc = {}
for line in open(acc_path, encoding='utf8'):
    p = line.rstrip('\n').split('\t')
    if len(p) == 3 and p[2]:
        first = p[2].split(',')[0]
        if first.isdigit(): acc.setdefault((p[0], p[1] or p[0]), int(first))
def group(q):
    d = {}
    for k, v in c.execute(q): d.setdefault(k, []).append(v)
    return d
kanji, kana = {}, {}
for i, s, t in c.execute('select ID,idseq,text from Kanji order by ID'): kanji.setdefault(s, []).append((i, t))
for i, s, t in c.execute('select ID,idseq,text from Kana order by ID'): kana.setdefault(s, []).append((i, t))
kjp, knp = group('select kid,text from KJP'), group('select kid,text from KNP')
senses = group('select idseq,ID from Sense order by ID')
gloss = group("select sid,text from SenseGloss where lang='' or lang='eng' or lang is null")
misc = group('select sid,text from misc')
COMMON = {'news1', 'ichi1', 'spec1', 'spec2', 'gai1'}
rows = []
for s, readings in kana.items():
    kid, reading = next(((i, t) for i, t in readings if COMMON & set(knp.get(i, []))), readings[0])
    ks = kanji.get(s, [])
    jid, writing = next(((i, t) for i, t in ks if COMMON & set(kjp.get(i, []))), ks[0] if ks else (None, ''))
    pri = set(knp.get(kid, [])) | set(kjp.get(jid, []))
    if not COMMON & pri: continue
    ids = senses.get(s, [])
    if not ids: continue
    usually_kana = any('kana alone' in m for m in misc.get(ids[0], []))
    text = '; '.join('/'.join(gloss.get(i, [])[:3]) for i in ids[:2] if gloss.get(i))
    if not text: continue
    text = text.replace('/', ', ')
    a = acc.get((writing or reading, reading))
    nf = min((int(p[2:]) for p in pri if p.startswith('nf')), default=49)
    rank = nf - (25 if 'ichi1' in pri else 0)
    rows.append([rank, '' if usually_kana else writing, reading, a, text[:90]])
rows.sort(key=lambda r: r[0])
json.dump([r[1:] for r in rows], open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'entries', sum(r[3] is not None for r in rows), 'with pitch')
