# Arabic and English: how translation works in Hearth

Hearth runs in English (default) and Arabic. Text comes from three places, and each one is translated in a different way.

| Where the text lives | Examples | How it is translated |
|---|---|---|
| Theme locale files | "Add to cart", "Search", "Menu", splash words | `locales/en.default.json` and `locales/ar.json` in the theme |
| Theme section content | Hero heading, button labels, section titles, block text | Translate & Adapt app, Theme group |
| Store content | Products, collections, pages, menus, filters, store name | Translate & Adapt app |

## 1. Fixed words: locale files

Short UI words are written in Liquid as `{{ 'general.cart' | t }}`.

- English lives in `locales/en.default.json`.
- Arabic lives in `locales/ar.json`.
- Both files must have the same keys. A missing Arabic key falls back to English.
- Editor labels live in `locales/*.schema.json`.

To add a new word:
1. Add the key to `en.default.json` and `ar.json`.
2. Use `{{ 'group.key' | t }}` in the Liquid file.

The splash words are an example: `splash.words` holds a comma-separated list.

## 2. Section text: the home template must contain it

Shopify can only translate text that is saved in a template JSON file. Text that exists only as a `default` in a section's schema cannot be translated, and it stays English on the Arabic site.

Hearth handles this in `scripts/design.py`. When it writes `src/designs/index.dN.json`, it copies every text default from each section schema into the template (settings and blocks).

After you change section text or add a section:

```
python3 scripts/design.py d1          # or d2 to d5
cp src/designs/index.d1.json templates/index.json
```

Then build, commit and push.

## 3. Content: Translate & Adapt

Shopify Translate & Adapt (free) handles theme section text, products, collections, pages, menus, filters, policies and store metadata.

### One-time setup (already done on Theme2)
1. Settings → Languages → Add language → Arabic.
2. Install **Translate & Adapt**.
3. Settings → Languages → Arabic → ⋯ → **Publish**.
4. Markets → your market → Languages → make sure Arabic is enabled there.

### Every time you push theme changes
1. Push the theme (see below).
2. Apps → Translate & Adapt → choose **Arabic**.
3. Click **Translate now**, then **Translate**. Leave "Publish Arabic after translation" off, because Arabic is already published.
4. Wait for the email, or reload the page until "Last translated" updates.
5. Open `https://your-store.myshopify.com/ar` and check.

Shopify only translates new or changed text. It does not overwrite text you have edited by hand.

### Fixing a bad translation by hand
Apps → Translate & Adapt → Arabic → Theme → Templates → Index - Home page. Each field shows the English text on the left. Type the Arabic on the right and save.

Other resources work the same way:
- Products, Collections, Pages, Menu, Filters and Store metadata.
- Policies are not auto-translated. Write the Arabic yourself.

Optional: turn on **Auto-sync translations** to re-translate new text weekly.

## 3b. Changing translations from the store admin (no code)

You can change any Arabic text straight from Shopify. You do not need to edit the theme or push.

**Open the editor:** Shopify admin → Apps → Translate & Adapt → choose **Arabic** in the language menu at the top.

The list on that page is split into groups. Open one, find the field, type the Arabic on the right, then save.

| What you want to change | Where to go |
|---|---|
| Home page headings, buttons, labels, section text | Theme → Templates → **Index - Home page** |
| About or Contact page sections | Theme → Templates → Page: About, Page: Contact |
| Header, footer, announcement bar | Theme → Section groups |
| Theme-wide settings (logo text, cart notes) | Theme → Theme settings |
| Product names and descriptions | Products → Products |
| Collection names | Products → Collections |
| Menu links (Home, Catalog, Contact) | Content → Menu |
| Filter names on collection pages | Online Store → Filters |
| Pages (About, Contact, Policies text) | Online Store → Pages and Policies |
| Store name | Online Store → Store metadata |

Tips:
- Use the search box at the top of a list ("Filter fields") to find a phrase.
- **Translate** at the top of a page re-runs the auto-translation for that page only. A hand-edited field is not overwritten.
- Arabic is saved at once and shows on `/ar` after a refresh.
- To check your change, open `https://your-store.myshopify.com/ar` in a private window.

**Change the English text (not just the Arabic):**
1. Open the theme editor: Online Store → Themes → Customize.
2. Choose the page, click the section, and edit the text.
3. Save, then go back to Translate & Adapt and click **Translate now** so the Arabic follows the new English.

**Which language am I editing?** In the theme editor, the language menu at the top switches between English and Arabic previews. Edits there change the English (default) text. Arabic is only changed in Translate & Adapt.

**The language switcher for customers:** the Arabic and English choice appears in the header and footer once Arabic is published and enabled in the market.

## 4. The store and brand name

The store name is set in Settings → General → Store name. Hearth uses **Hearth** in both languages. If the Arabic title ever changes, check the store metadata translation in Translate & Adapt and set it to "Hearth".

## 5. Checklist: make a change, then publish it

1. Edit the theme.
   - Fixed words: `locales/en.default.json` and `locales/ar.json`.
   - Section text: edit the schema defaults or `scripts/design.py`, then regenerate the template as shown above.
2. Build the theme assets (`npm run build`) and copy `assets/theme.css` and `assets/theme.js` into the theme.
3. Commit, one commit per change, with a short natural message.
4. Push to GitHub: `git push`
5. Update the live theme:
   ```
   shopify theme push --store YOUR-STORE --live --nodelete --ignore config/settings_data.json
   ```
   To test first, use `--unpublished --theme "Hearth test"`.
6. Run **Translate now** for Arabic (section 3).
7. Check `/ar` and `/` in a private window. This also lets you see the splash.

## 6. Right-to-left layout

Arabic pages use `dir="rtl"` from the theme. After a layout change, view `/ar` and check these:
- Menus, the header and the cart drawer.
- Product, collection and cart pages.
- Sliders and arrows.
- The custom select dropdowns and the scrollbar.

## 7. Adding another language later

1. Settings → Languages → Add language.
2. Create `locales/<code>.json` and `locales/<code>.schema.json` by copying the English files.
3. Translate the values.
4. Run Translate now for the new language.
5. Publish the language and enable it in your market.
