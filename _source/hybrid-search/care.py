"""Builds care/gate.json for gg-care.js: python3 -I care.py <folder of GG_CARDS with gg.py and rule6.json>
Everything in it (word lists, learned weights, thresholds) is the exhibition team's own check, copied out of their two files. Nothing is typed here.
"""
import sys, json, os
src = sys.argv[1]; sys.path.insert(0, src); import gg
r = json.load(open(src + '/rule6.json', encoding='utf8'))
def gate(g): return {k: g[k] for k in ('classes', 'buckets', 'scale', 'intercept', 'weights', 'concepts') if k in g}
out = {k: r[k] for k in ('english', 'indic', 'letters', 'slips')}
out['first'] = gate(r['learned'])
for name, key in (('second', 'learned_2'), ('third', 'learned_3'), ('fourth', 'learned_4'), ('fifth', 'learned_5')): out[name] = gate(r[key])
out['concepts'] = r['learned_4']['concepts']
if out['fourth'].get('concepts') == out['concepts']: del out['fourth']['concepts']
if out['fifth'].get('concepts') == out['concepts']: del out['fifth']['concepts']
out['needs'] = {k: r['needs'][k] for k in ('kinds', 'groups', 'small', 'leave', 'other_languages')}
out['patterns'] = {'subject': gg.SUBJECT.pattern, 'myself': gg.MYSELF.pattern, 'kannada': gg.MYSELF_KANNADA.pattern}
out['sound'] = gg.SOUND
out['numbers'] = {k: getattr(gg, k) for k in 'SOUNDS SECOND SPEAKS SPEAKS_NOT_I DOUBT DOUBT_NOT_I ALONE CERTAIN RUIN NEARLY_CERTAIN LISTED V10_SOUNDS V10_SPEAKS V10_SPEAKS_NOT_I V10_QUIET V10_QUIET_NOT_I OTHER_TONGUES'.split()}
to = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'care', 'gate.json')
json.dump(out, open(to, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(os.path.getsize(to), 'bytes')
