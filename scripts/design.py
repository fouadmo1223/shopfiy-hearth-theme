#!/usr/bin/env python3
"""Writes templates/index.json for one design:  python3 scripts/design.py d1
Images use files already uploaded to the store (shopify://shop_images/...)."""
import json, sys, re, os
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


TEXT_TYPES = {'text', 'textarea', 'richtext', 'inline_richtext'}
_schemas = {}
def schema_of(t):
    if t not in _schemas:
        src = open(os.path.join('sections', t + '.liquid'), encoding='utf-8').read()
        m = re.search(r'\{%-?\s*schema\s*-?%\}(.*?)\{%-?\s*endschema', src, re.S)
        _schemas[t] = json.loads(m.group(1)) if m else {}
    return _schemas[t]
def defaults(settings_schema):
    return {x['id']: x['default'] for x in settings_schema or []
            if x.get('type') in TEXT_TYPES and x.get('id') and x.get('default')}
def fill_text(out):
    """Write each text default from the section schema into the template, so Shopify can translate it."""
    for sec in out['sections'].values():
        sc = schema_of(sec['type'])
        for k, v in defaults(sc.get('settings')).items():
            sec['settings'].setdefault(k, v)
        bs = {b['type']: defaults(b.get('settings')) for b in sc.get('blocks', [])}
        for b in sec.get('blocks', {}).values():
            for k, v in bs.get(b['type'], {}).items():
                b['settings'].setdefault(k, v)
    return out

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
 ('type', S('d1-type-image', image=I('living2'))),
 ('spot', S('d1-spotlight', [B('note', text='Solid oak', x=8, y=14)], product='round-coffee-table')),
 ('pins', S('d1-hotspots', [B('pin', product='dune-sofa', x=34, y=62), B('pin', product='round-coffee-table', x=55, y=76), B('pin', product='ember-floor-lamp', x=82, y=45)], image=I('living3'))),
 ('quote', S('d1-testimonials', [B('quote'), B('quote', quote='Quiet, solid and beautifully made. Our dining table is the centre of the house now.', name='Omar K.', place='New Cairo'), B('quote', quote='They delivered, placed and took the packaging away. Nothing else compares.', name='Layla M.', place='Maadi')])),
 ('journal', S('d1-journal')),
 ('ig', S('d1-instagram', [B('image', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','shelf']])),
 ('sale', S('d1-sale', image=I('living3'))),
 ('news', S('d1-newsletter')),
]
D2 = [
 ('hero', S('d2-hero', image=I('living2'), collection='living-room')),
 ('statement', S('d2-statement')),
 ('arches', S('d2-arches', [B('arch', collection='living-room', image=I('living1')), B('arch', collection='dining', image=I('dine2')), B('arch', collection='bedroom', image=I('bed1'))])),
 ('doors', S('d2-doors', image_a=I('chair'), image_b=I('fire'))),
 ('carousel', S('d2-carousel', [B('slide', collection=c, image=I(k)) for c,k in [('living-room','living3'),('bedroom','bed3'),('dining','dine1'),('workspace','shelf'),('entryway','side'),('best-sellers','cab')]])),
 ('spot', S('d2-spotlight', [B('spec'), B('spec', text='Hand-rubbed oil finish'), B('spec', text='Ten-year guarantee')], product='arch-dining-table')),
 ('tabs', S('d2-tabs', [B('tab', collection=c, image=I(k)) for c,k in [('living-room','living2'),('bedroom','bed1'),('dining','dine2')]])),
 ('best', S('d2-bestsellers', collection='best-sellers', limit=4)),
 ('zoom', S('d2-zoom', image=I('fire'))),
 ('reel', S('d2-reel', [B('frame', image=I(k), caption=c) for k,c in [('living1','The sitting room'),('dine1','The long table'),('bed2','The quiet bedroom'),('cab','The reading wall'),('chair','The corner chair')]])),
 ('time', S('d2-timeline', [B('moment', image=I('wood')), B('moment', year='2016', title='A showroom in Cairo', text='Our first space where you can sit, touch and take samples home.', image=I('room')), B('moment', year='Today', title='Made to order', text='Each piece is built for one home, finished by hand and delivered with care.', image=I('side'))])),
 ('duo', S('d2-duo', [B('item', product='dune-sofa', label='Living'), B('item', product='arch-dining-table', label='Dining')])),
 ('quote', S('d2-quote', [B('quote'), B('quote', quote='The oak table has a presence that photographs cannot capture.', name='Karim S.', place='Zamalek')])),
 ('pillars', S('d2-pillars', [B('pillar'), B('pillar', icon='shield', title='Ten-year guarantee', text='Frames and joinery covered for a decade.'), B('pillar', icon='leaf', title='Honest materials', text='Solid wood, natural fibres and low-impact oils.'), B('pillar', icon='chat', title='Private concierge', text='Advice from a designer, by appointment or chat.')])),
 ('swatch', S('d2-swatches', [B('finish', image=I('wood')), B('finish', name='Natural walnut', color='#6b4a32', image=I('linen')), B('finish', name='Ivory linen', color='#d8cdb8', image=I('vase'))])),
 ('arrivals', S('d2-arrivals', collection='all')),
 ('atelier', S('d2-atelier', image_a=I('dine2'), image_b=I('wood'))),
 ('numbers', S('d2-numbers', [B('stat'), B('stat', value='4200', suffix='', label='Homes furnished'), B('stat', value='12', suffix='', label='Master makers'), B('stat', value='10', suffix='-year', label='Guarantee')])),
 ('press', S('d2-press')),
 ('private', S('d2-private', image=I('bed1'))),
 ('sale', S('d2-sale', image=I('living3'))),
 ('faq', S('d2-faq', [B('qa'), B('qa', question='Can I see fabrics before I order?', answer='Yes. We send up to six free samples to your door.'), B('qa', question='What is your return policy?', answer='Stock pieces can be returned within 14 days. Made-to-order pieces are covered by our guarantee.')])),
 ('journal', S('d2-journal')),
 ('gallery', S('d2-gallery', [B('image', image=I(k)) for k in ['living1','bed1','dine1','cab','chair']])),
 ('news', S('d2-newsletter')),
]
D3 = [
 ('hero', S('d3-hero', image=I('living3'), collection='living-room')),
 ('tape', S('d3-tape')),
 ('index', S('d3-index', [B('row', collection=c, image=I(k)) for c,k in [('living-room','living2'),('bedroom','bed2'),('dining','dine1'),('workspace','shelf'),('entryway','side')]])),
 ('grid', S('d3-grid', collection='best-sellers', limit=8)),
 ('manifesto', S('d3-manifesto')),
 ('collage', S('d3-collage', [B('photo', image=I(k), caption=f'Fig. {i+1}') for i,k in enumerate(['living1','chair','dine2','bed3','fire'])])),
 ('feature', S('d3-feature', [B('small', product='oslo-armchair'), B('small', product='ember-floor-lamp')], product='dune-sofa', image=I('living2'))),
 ('stats', S('d3-stats', [B('stat'), B('stat', value='10', suffix='yr', label='Guarantee'), B('stat', value='0', suffix='', label='Flat packs'), B('stat', value='4200', suffix='+', label='Rooms furnished')])),
 ('rail', S('d3-rail', collection='all')),
 ('halves', S('d3-halves', [B('half', collection='dining', image=I('dine2')), B('half', collection='bedroom', image=I('bed1'))])),
 ('steps', S('d3-steps', [B('step'), B('step', title='Build', text='We cut, join and finish it by hand.'), B('step', title='Ship', text='Wrapped, delivered and placed.'), B('step', title='Live', text='Use it hard. We guarantee it for ten years.')])),
 ('spec', S('d3-spec', [B('row'), B('row', key='Joinery', value='Mortise and tenon, no screws'), B('row', key='Lead time', value='4 to 6 weeks')], product='arch-dining-table', image=I('dine1'))),
 ('overlay', S('d3-overlay', image=I('room'))),
 ('strips', S('d3-strip', [B('strip', image=I('living1')), B('strip', title='Tables', caption='Fig. B', image=I('dine2')), B('strip', title='Beds', caption='Fig. C', image=I('bed1'))])),
 ('promo', S('d3-sticker-promo')),
 ('mosaic', S('d3-mosaic', [B('tile', image=I(k)) for k in ['living1','cab','bed2','side','dine1','shelf']])),
 ('tabs', S('d3-tabs', [B('tab', collection=c) for c in ['living-room','bedroom','dining']])),
 ('quote', S('d3-quote', [B('quote'), B('quote', quote='Heavy, honest and built like a tank. Ten out of ten.', name='Hassan', place='Giza')])),
 ('materials', S('d3-materials', [B('material'), B('material', name='Walnut', text='Dark, warm and fine-grained.', origin='N. America'), B('material', name='Linen', text='Washed until soft.', origin='Belgium'), B('material', name='Steel', text='Powder-coated black.', origin='Egypt')])),
 ('values', S('d3-values', [B('value'), B('value', title='Loud', text='Shapes that start conversations.'), B('value', title='Forever', text='A ten-year guarantee, in writing.')])),
 ('faq', S('d3-faq', [B('qa'), B('qa', question='Can I return it?', answer='Within 14 days for stock pieces.'), B('qa', question='What wood is it?', answer='European oak and walnut, sustainably sourced.')])),
 ('journal', S('d3-journal')),
 ('social', S('d3-social', [B('image', image=I(k)) for k in ['living1','bed1','dine1','chair']])),
 ('news', S('d3-newsletter')),
 ('contact', S('d3-contact')),
]
D4 = [
 ('hero', S('d4-hero', [B('float', product='oslo-armchair'), B('float', product='ember-floor-lamp')], image=I('living2'), collection='living-room')),
 ('ticker', S('d4-ticker')),
 ('intro', S('d4-intro', image_a=I('bed1'), image_b=I('vase'), image_c=I('chair'))),
 ('circles', S('d4-circles', [B('circle', collection=c, image=I(k)) for c,k in [('living-room','living3'),('bedroom','bed3'),('dining','dine1'),('workspace','shelf'),('entryway','side')]])),
 ('carousel', S('d4-carousel', collection='all')),
 ('benefits', S('d4-benefits', [B('benefit'), B('benefit', icon='truck', title='Gentle delivery', text='Placed in your room, packaging taken away.'), B('benefit', icon='shield', title='Ten-year care', text='We repair and refinish what we make.'), B('benefit', icon='heart', title='Made for living', text='Rounded edges, durable finishes, easy to clean.')])),
 ('feature', S('d4-feature', [B('tag'), B('tag', text='Plant-based oil'), B('tag', text='Made to order')], product='round-coffee-table', image=I('living3'))),
 ('story', S('d4-sticky-story', [B('chapter', image=I('wood')), B('chapter', title='Shaped by hand', text='Every curve is sanded by a person, not a machine.', image=I('side')), B('chapter', title='Finished with oil', text='A plant-based finish that lets the wood breathe.', image=I('cab'))], image=I('dine2'))),
 ('materials', S('d4-materials', [B('material', image=I('wood')), B('material', name='Linen', image=I('linen')), B('material', name='Ceramic', image=I('vases')), B('material', name='Plaster', image=I('conc'))])),
 ('tabs', S('d4-tabs', [B('tab', collection=c) for c in ['living-room','bedroom','dining']])),
 ('banner', S('d4-banner', image=I('bed2'))),
 ('best', S('d4-bestsellers', collection='best-sellers', limit=8)),
 ('twin', S('d4-duo', [B('tile', collection='dining', image=I('dine2')), B('tile', collection='workspace', image=I('shelf'))])),
 ('room', S('d4-room-set', [B('item', product='dune-sofa'), B('item', product='round-coffee-table'), B('item', product='ember-floor-lamp')], image=I('living1'))),
 ('arrivals', S('d4-arrivals', collection='all')),
 ('green', S('d4-green', [B('fact'), B('fact', value='0', label='Plastic in our packaging')])),
 ('quote', S('d4-quote', [B('quote', avatar=I('vase')), B('quote', quote='The oak is beautiful and the delivery team was so careful.', name='Omar', place='Maadi', avatar=I('linen'))])),
 ('numbers', S('d4-numbers', [B('stat'), B('stat', value='100', suffix='%', label='Plant-based finishes'), B('stat', value='10', suffix='yr', label='Guarantee')])),
 ('process', S('d4-process', [B('step', image=I('wood')), B('step', title='Made', text='Shaped and finished by hand in our workshop.', image=I('side')), B('step', title='Delivered', text='Carried in, placed and unpacked for you.', image=I('room'))])),
 ('ribbon', S('d4-photo-marquee', [B('photo', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','fire']])),
 ('makers', S('d4-makers', [B('maker', image=I(k)) for k in ['vase','linen','wood','vases']])),
 ('faq', S('d4-faq', [B('qa'), B('qa', question='Can I try fabrics first?', answer='Yes, we post free samples.'), B('qa', question='Is the finish safe for kids?', answer='Yes, we use plant-based, low-VOC oils.')])),
 ('journal', S('d4-journal')),
 ('social', S('d4-circles-social', [B('image', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','shelf']])),
 ('news', S('d4-newsletter')),
]
D5 = [
 ('hero', S('d5-hero', [B('float', product='oslo-armchair'), B('float', product='ember-floor-lamp')], image=I('living2'), collection='living-room')),
 ('ticker', S('d5-ticker')),
 ('bento', S('d5-bento', [B('tile', collection=c, image=I(k)) for c,k in [('living-room','living3'),('dining','dine1'),('bedroom','bed3'),('workspace','shelf'),('entryway','side'),('best-sellers','chair')]])),
 ('numbers', S('d5-numbers', [B('stat'), B('stat', value='48', suffix='h', label='Average delivery to Cairo'), B('stat', value='10', suffix='yr', label='Guarantee on frames'), B('stat', value='4.9', suffix='/5', label='Customer rating')])),
 ('stack', S('d5-stack', [B('card', image=I('wood')), B('card', title='Made by hand', text='Joints are cut, sanded and oiled by people, not robots.', image=I('side')), B('card', title='Built to be moved', text='Knock-down hardware that survives every apartment you will ever have.', image=I('cab')), B('card', title='Delivered and placed', text='Our team carries it up, builds it and takes the packaging away.', image=I('room'))])),
 ('pop', S('d5-pop', [B('feat'), B('feat', text='Hand-rubbed oil'), B('feat', text='Ten-year guarantee')], product='arch-dining-table', image=I('dine1'))),
 ('rail', S('d5-rail', collection='all', limit=8)),
 ('split', S('d5-split', image_a=I('living1'), image_b=I('dine2'))),
 ('list', S('d5-list', [B('item', collection=c, image=I(k)) for c,k in [('living-room','living3'),('bedroom','bed2'),('dining','dine1'),('workspace','shelf'),('entryway','side')]])),
 ('promo', S('d5-promo', collection='living-room')),
 ('tabs', S('d5-tabs', [B('tab', collection=c) for c in ['living-room','bedroom','dining']])),
 ('best', S('d5-best', collection='best-sellers', limit=8)),
 ('perks', S('d5-benefits', [B('perk'), B('perk', icon='return', title='30-day returns', text='Changed your mind? We collect it and refund you.'), B('perk', icon='shield', title='Ten-year guarantee', text='Frames are covered for a decade, no small print.'), B('perk', icon='chat', title='Real humans', text='Message us any time and a person answers.')])),
 ('steps', S('d5-steps', [B('step', image=I('wood')), B('step', title='Build', text='We make it to order in our workshop.', image=I('side')), B('step', title='Enjoy', text='Delivered, placed and guaranteed.', image=I('room'))])),
 ('compare', S('d5-compare', [B('row'), B('row', row='Joinery', other='Staples and glue'), B('row', row='Finish', other='Plastic lacquer'), B('row', row='Repairs', other='Throw it away'), B('row', row='Guarantee', other='One year')])),
 ('quotes', S('d5-quotes', [B('quote', avatar=I('vase')), B('quote', quote='The dining table is the heaviest, nicest thing I have ever bought online.', name='Omar K.', place='New Cairo', avatar=I('linen')), B('quote', quote='They carried the sofa up four floors and smiled. Hired.', name='Nour H.', place='Alexandria', avatar=I('vases'))])),
 ('faq', S('d5-faq', [B('qa'), B('qa', question='Can I see fabrics first?', answer='Yes. We post free swatches to anywhere in Egypt.'), B('qa', question='Do you assemble it?', answer='Always, and we take the packaging with us.'), B('qa', question='What if it does not fit?', answer='Return it within 30 days for a full refund.')])),
 ('gallery', S('d5-gallery', [B('image', image=I(k), caption=c) for k,c in [('living1','Zamalek'),('cab','Maadi'),('bed2','Sheikh Zayed'),('side','Heliopolis'),('dine2','New Cairo'),('chair','Dokki'),('shelf','Nasr City'),('bed1','Giza')]])),
 ('reel', S('d5-reel', [B('photo', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','fire']])),
 ('arrivals', S('d5-arrivals', collection='all')),
 ('drop', S('d5-drop', collection='best-sellers')),
 ('journal', S('d5-journal')),
 ('cta', S('d5-cta', image_a=I('chair'), image_b=I('fire'))),
 ('social', S('d5-social', [B('image', image=I(k)) for k in ['living1','bed1','dine1','cab','chair','shelf']])),
 ('news', S('d5-newsletter')),
]
DESIGNS = {'d1': D1, 'd2': D2, 'd3': D3, 'd4': D4, 'd5': D5}
if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else 'd1'
    # replace handle strings with real handles only where the setting is a resource: Shopify stores the handle
    out = fill_text(build(d, DESIGNS[d]))
    json.dump(out, open(f'src/designs/index.{d}.json', 'w'), indent=2, ensure_ascii=False)
    print('wrote src/designs/index.'+d+'.json for', d, len(DESIGNS[d]), 'sections')
