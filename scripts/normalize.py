#!/usr/bin/env python3
"""Expand @S(class)/@E macros and complete the schema of every sections/dN-*.liquid file.
Usage: python3 scripts/normalize.py [d1 d2 ...]   (default: all)"""
import json, re, sys, glob
prefixes = sys.argv[1:] or ['d1','d2','d3','d4','d5']
COMMON = [
 {"type":"header","content":"Spacing and motion"},
 {"type":"range","id":"pad_t","label":"Top spacing","min":0,"max":200,"step":8,"unit":"px","default":96},
 {"type":"range","id":"pad_b","label":"Bottom spacing","min":0,"max":200,"step":8,"unit":"px","default":96},
 {"type":"checkbox","id":"anim","label":"Enable animations","default":True},
]
bad=0
for pre in prefixes:
    for f in sorted(glob.glob(f'sections/{pre}-*.liquid')):
        s = open(f).read()
        d = pre
        s = re.sub(r'@S\(([^)]*)\)', lambda m: f'<section class="{d} {m.group(1)}" id="s-{{{{ section.id }}}}" data-anim="{{{{ section.settings.anim }}}}" style="--pt:{{{{ section.settings.pad_t }}}}px;--pb:{{{{ section.settings.pad_b }}}}px">', s)
        s = s.replace('@E', '</section>')
        m = re.search(r'\{%\s*schema\s*%\}(.*?)\{%\s*endschema\s*%\}', s, re.S)
        if not m: print('NO SCHEMA', f); bad+=1; continue
        sch = json.loads(m.group(1))
        ids = {x.get('id') for x in sch.get('settings', [])}
        if 'pad_t' not in ids:
            sch.setdefault('settings', []).extend(COMMON)
        if len(sch['name']) > 25: print('NAME TOO LONG', f, sch['name']); bad+=1
        if 'presets' not in sch and not sch.get('blocks') == 'x':
            sch['presets'] = [{"name": sch['name']}]
            if sch.get('blocks') and sch.get('_preset_blocks'):
                pass
        sch.pop('_preset_blocks', None)
        out = s[:m.start()] + '{% schema %}\n' + json.dumps(sch, indent=2, ensure_ascii=False) + '\n{% endschema %}' + s[m.end():]
        open(f, 'w').write(out)
print('done, problems:', bad)
