#!/usr/bin/env python3
"""Writes templates/index.json for one design:  python3 scripts/design.py d1
Images use files already uploaded to the store (shopify://shop_images/...)."""
import json, sys
def img(k): return f"shopify://shop_images/photo-{k}.jpg"
IM = {
 'living1':'1550581190-9c1c48d21d6c','living2':'1705326701287-346fc37a2c86','living3':'1646987916641-1f3c8992daa2',
 'side':'1628152371231-936cf45eb8f3','cab':'1713810958247-01dbd76b4a61','dine1':'1765021098997-9dad0afba661','dine2':'1785528266148-c5fe8a2470a4',
 'bed1':'1750420556288-d0e32a6f517b','bed2':'1698517486200-e89403ea2738','bed3':'1644057501622-dfa7dd26dbfb',
 'arch1':'1748764720733-3bb4c52ab6f9','room':'1641159930908-e9eb9ccdc002','conc':'1591899916532-fc91c9d7fc01',
 'chair':'1759722667550-81316a23d723','fire':'1666713838610-bbfe08cc930f','shelf':'1778088442532-2a3ed3767931',
 'wood':'1736506159776-22ca388780fa','linen':'1528458909336-e7a0adfed0a5','vases':'1572853566597-b83cde546912','vase':'1612196808214-b8e1d6145a8c'}
I = lambda k: img(IM[k])
def S(t, blocks=None, **kw):
    d = {"type": t, "settings": kw}
    if blocks: d["blocks"] = {f"b{i}": b for i, b in enumerate(blocks)}; d["block_order"] = [f"b{i}" for i in range(len(blocks))]
    return d
def B(t, **kw): return {"type": t, "settings": kw}
def build(name, items):
    sections, order = {}, []
    for i, (t, d) in enumerate(items):
        k = f"{name}{i+1:02d}"; sections[k] = d; order.append(k)
    return {"sections": sections, "order": order}

D1 = [
 ('hero', S('d1-hero', image=I('living2'), collection='living-room')),
 ('split', S('d1-split-hero', image_a=I('living1'), image_b=I('chair'), product='oslo-armchair', collection='living-room')),
 ('show', S('d1-showcase', product='dune-sofa')),
 ('mq', S('d1-marquee')),
 ('grid', S('d1-asym-grid', collection='best-sellers', limit=6)),
 ('cg', S('d1-collection-gallery', collection='living-room')),
 ('rooms', S('d1-rooms', [B('room', collection=c) for c in ['living-room','bedroom','dining','workspace','entryway']])),
 ('cat', S('d1-categories', [B('category', collection=c, title=t, image=I(k)) for c,t,k in [('living-room','Seating','living3'),('dining','Tables','dine1'),('bedroom','Beds','bed2'),('workspace','Storage','shelf'),('entryway','Benches','room'),('best-sellers','Lighting','fire')]])),
 ('gal', S('d1-gallery-x', [B('image', image=I(k), caption=c) for k,c in [('living1','Living room, Zamalek'),('cab','Reading wall, Maadi'),('bed2','Bedroom, Sheikh Zayed'),('side','Hallway, Heliopolis'),('chair','Corner, New Cairo'),('fire','Lounge, Garden City'),('shelf','Study, Dokki'),('bed3','Guest room, Mohandessin')]])),
 ('stack', S('d1-stack', [B('card', product=p) for p in ['dune-sofa','arch-dining-table','haven-bed-frame']])),
 ('full', S('d1-fullbleed', image=I('dine2'))),
 ('mat', S('d1-materials', [B('material', image=I('wood'), name='Solid oak', text='Oiled, never lacquered, so scratches become patina.'), B('material', image=I('linen'), name='Washed linen', text='Soft from the first day and easy to launder.'), B('material', image=I('vases'), name='Ceramic', text='Hand-glazed in small batches.'), B('material', image=I('conc'), name='Plaster and stone', text='Matte, cool and quietly architectural.')])),
 ('phil', S('d1-philosophy', [B('principle', title='Fewer, better', text='Every piece earns its place. Nothing is added for decoration.'), B('principle', title='Made by hand', text='Joinery you can see and feel, finished one piece at a time.'), B('principle', title='Built to stay', text='Repairable, refinishable and covered for ten years.')])),
 ('craft', S('d1-craft', [B('step', image=I('wood'), title='Select the timber', text='We pick each board by hand for grain, colour and weight.'), B('step', image=I('side'), title='Cut the joints', text='Mortise and tenon, glued and pegged. No screws in the frame.'), B('step', image=I('cab'), title='Finish by hand', text='Three coats of hard-wax oil, rubbed in and buffed.')])),
 ('best', S('d1-bestsellers', collection='best-sellers', limit=8)),
 ('new', S('d1-new-arrivals', collection='all', limit=8)),
 ('look', S('d1-lookbook', image_1=I('bed1'), image_2=I('chair'), image_3=I('dine1'), image_4=I('bed3'))),
 ('type', S('d1-type-image', image=I('room'))),
 ('spot', S('d1-spotlight', [B('note', text='Solid oak', x=8, y=14)], product='round-coffee-table')),
 ('pins', S('d1-hotspots', [B('pin', product='dune-sofa', x=34, y=62), B('pin', product='round-coffee-table', x=55, y=76), B('pin', product='ember-floor-lamp', x=82, y=45)], image=I('living3'))),
 ('quote', S('d1-testimonials', [B('quote'), B('quote', quote='Quiet, solid and beautifully made. Our dining table is the centre of the house now.', name='Omar K.', place='New Cairo'), B('quote', quote='They delivered, placed and took the packaging away. Nothing else compares.', name='Layla M.', place='Maadi')])),
 ('journal', S('d1-journal')),
 ('ig', S('d1-instagram', [B('image', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','shelf']])),
 ('promo', S('d1-promo', image=I('dine1'))),
 ('news', S('d1-newsletter')),
]
DESIGNS = {'d1': D1}
if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else 'd1'
    # replace handle strings with real handles only where the setting is a resource: Shopify stores the handle
    json.dump(build(d, DESIGNS[d]), open('templates/index.json', 'w'), indent=2, ensure_ascii=False)
    print('wrote templates/index.json for', d, len(DESIGNS[d]), 'sections')
