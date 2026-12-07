# Web Stacker (prototype)

A no-code, no-AI, drag-and-drop website builder whose building blocks come from the
`ridanza-premium-landing-v0.4.12.zip` page. Panels sit on the right so the page you edit stays in view. Open `index.html` from a local web server
(for example `python3 -m http.server`) or use the published preview.

## What you can do

- **Home screen** (opens first, and the Web Stacker logo returns to it): start a blank site or pick a template;
  reopen, export, duplicate or delete your projects; import a site file; upload images that every project can use.
  Projects and media are saved in this browser.

- **Start from a template**: Ride app launch, Product page, Riding club, Vlog, Online shop, Link in bio, Video channel, Blank page, plus the design templates listed under "Templates from design references".
  "Use for this page" replaces the page; "Add its sections" appends them.
- **Drag sections** (28 of them, including shop, video and social blocks) from the Sections drawer to a blue drop line between sections, or click to add below the selection.
- **Drag elements** (heading, paragraph, button, status chip, image, phone mockup, depth photo, shape, icon, line)
  onto any section and place them freely. They snap to the centre and to each other's edges (hold Shift to stop snapping).
  Corner handles resize; on text they scale the font.
- **Double-click any text** on the page to type over it. Enter saves, Esc cancels.
- **Drop a photo** from the Photos drawer onto any picture to swap it, onto an image element to replace it,
  or onto empty space to add it. Upload your own images (kept in this browser, shrunk to 1600 px).
- **Inspector** (right): every field of the selected section, list items (scenes, steps, tiles, questions)
  with add, remove and reorder; for elements: text, size, font, align, colour, link, corners, opacity,
  animation (fade, rise, zoom, pop, slide, parallax) and exact position.
- **Theme**: a theme generator (main colour + harmony: complementary, analogous, triad, split, one colour; dark or light; 12 font pairings; "Surprise me" and six fresh ideas at a time, with accent contrast kept readable), four ready-made palettes, every colour editable, corner radius.
- **Widgets**: Title (solid, outline, accent, gradient, highlight), Carousel (auto-advancing, arrows, dots), Video (YouTube, Vimeo or .mp4, plays on click in the published page), Parallax image.
- **Transitions**: a Transition divider section (wave, slant, curve, zigzag, peaks, fade) and nine section entrances (fade up, fade, zoom, slide left or right, blur, wipe, curtain).
- **Parallax**: any section can take a background image that scrolls slower than the page, with depth and tint; elements can also use a parallax animation.
- **Pages**: add, duplicate, rename, delete. **Layers** lists sections and their elements.
- **Desktop / Phone** canvas, zoom, undo and redo (80 steps), autosave to this browser.
- **Preview** plays the scroll scenes; **Export** gives one HTML file per page (images packed in),
  copyable HTML, and a site JSON you can save and reopen.

## Import from a website

On the start page, **Import from a website** rebuilds an existing page as an editable Web Stacker project. There is no AI: `importer.js` reads the page's HTML with fixed rules.

- **Theme:** background, text and accent colours from the page (or its CSS), and the closest of Web Stacker's font pairings.
- **Navigation and footer:** logo, menu links, a button that looks like a call to action, footer link columns and small print.
- **Sections:** the first block with the main heading becomes the hero. Embedded videos become *Featured video*, email forms *Sign-up form*, `details` or question headings *FAQ*, `blockquote`s *Quotes*. Repeated items become *Product grid* (when they carry prices), *Stats row*, *Photo tiles*, *Carousel* or *Feature tiles*. Anything else becomes a *Blank canvas* with its heading, text, button and photo as free elements.
- **Placeholders:** two ticks swap all text for placeholder text and all photos for the built-in stock photos, keeping only the layout.

Getting the page: browsers do not let one site read another, and the Claude viewer blocks every outside request, so the address field works only where the site allows it. The other ways in:

1. **Bookmarklet:** copy it from the dialog, save it as a bookmark, click it on the site you want, then paste here. It copies the page as you see it, after its scripts ran, with its real colours and fonts.
2. **Paste or upload:** paste the page source, or upload a saved `.html` page. Add the page address so links and photos keep working.
3. **Helper:** run `python3 tools/ws-proxy.py` on your computer. It listens on `http://127.0.0.1:8787`, fetches public pages only, and the address field then works.

What does not come over: logins, checkouts, search, scripts, animations, and pages built entirely by JavaScript (use the bookmarklet for those). Photos keep pointing at the original site until you swap them. Import only sites you own or have permission to reuse.

## Themes from reference images

Three themes, each with a matching start template, were added from the user's mood images (style only, no brand names or logos):

- **Neon dashboard:** near-black cards, neon green accent with a violet glow, monospaced numbers.
- **Retro appliance:** warm off-white, orange controls, soft raised shadows, tight grotesk type.
- **Studio panel:** light grey hardware panel, charcoal buttons with a pressed edge, wide technical display type.

Themes can now carry their own font, corner radius, card shadow and button shadow. All sample text is now "your info" placeholders, and the pack's brand name was removed from templates, sections and the app-screen photos.

## Templates from design references

Twelve templates were built from the user's 16 reference designs (layout and style only: generic names, placeholder text, no logos, brand names or people photos). Each works on desktop and phone, and every text, colour, theme and font can be changed.

| Template | Built on |
|---|---|
| Pixel agent, Pixel agency | Statement hero with pixel or scan effects, partner strip |
| Trading bento | 4-column bento hero (photo, wave, about, chart cards) |
| AI product | Statement hero with notched picture and stats pill |
| Bento benefits | Bento grid with charts, chat, avatars and app icons |
| Project dashboard | Progress, meetings, roadmap and efficiency widgets |
| Sales app, Chat app, Voice app, Weather app, Smart home | App showcase with phone screens |
| UI kit | Component showcase (buttons, inputs, toast, card, calendar) |

New sections: **Statement hero** (split, trio or pixel layouts), **Bento grid** (3 or 4 columns, sizes small/tall/wide/big, 15 built-in visuals), **App showcase** (8 phone screen types), **UI kit**.

Colour palette themes from the last three images: **Cream** (#e8d8c9, #4b607f, #f3701e), **Crimson** (#ad0013, #a67d43, #121312) and **Berry** (#8A509E, #FA99C5, #0A2670). New styled themes: Mono, Agency, Lime dark, Silver, Sage, Lime light, Violet, Afterglow, Sunrise, Smart home, Coral. New fonts: Pixel, Pixel sans, Wide.

Phone menu styles (Nav section, "Menu on phones"): **menu** (dropdown), **drawer** (side panel), **tabs** (icon tab row), **hidden**.

## Editor layout

- **Template carousels**: templates sit in swipeable rows, grouped **by type**, **by style** or **phone or desktop** (switch at the top, remembered). Templates made for phones show in a phone frame with their info: theme colours, font, number of sections.
- **Panel**: the title bar on the right-hand panel can make it **small** (compact), **undock** it to float over the page (drag the bar to move it, pull the corner to resize, double-click the bar to dock again) or **minimize** it (click any rail icon to bring it back). On phones the sheet has a small size too.
- **Zoom**: minus and plus step from 5% to 300%, **Fit** fits the width, **Whole page** shows the full page. Ctrl or Cmd plus the mouse wheel (or a trackpad pinch) zooms at the pointer; on phones pinch with two fingers.
- **Every part is clickable and resizable**: click any piece inside a section (phone mockup, card, button, icon, picture, heading, text) to select it. An orange box shows what is selected. Corner handles scale it, side handles change width or height, and dragging moves it. "Up a level" selects what holds it, and Hide and Reset are on its tag. The Edit panel has Text, Pictures, Style (scale, width, height) and Position for it. Changes made in Desktop view also apply on phones unless you change them in Phone view, which keeps its own sizes. Click a selected part again to reach a smaller piece inside it, and click or tap selected text again (or double-click it) to type.
- **Edit menus by category**: the Edit panel shows a row of icons (Text, Links, Lists, Pictures, Style, Motion, Position). Tapping one opens only that category. Clicking text or a picture on the page jumps to its category.

More phone templates (full-screen app on phones): **Gaming**: Quest tracker, Adventure game, Game wallet, Game controller. **Sports**: Workout app, Match day. **Fashion shop**: Fashion shop, Techwear drop. Pictures inside the phone screens are generated placeholders; swap them under Lists, Phone screens, Picture.

Also added: **Alarm clock app** phone template (LCD green theme, DSEG segment fonts, clock and time-picker phone screens).

## Free asset libraries

- **Icons:** 2,181 Lucide icons (ISC licence) are bundled in `icons-lucide.js`. Search them in Elements, or with the icon picker in any icon field.
- **Fonts:** 35 font pairings, all open-licence (OFL) Google Fonts, in the theme generator.
- **Backgrounds:** 16 generated SVG backgrounds (waves, blobs, dots, grid, stripes, glow, aurora, sunset and more) under Photos. They are drawn from the site's theme colours, so they recolour when the theme changes.
- **Photo search** under Photos: Openverse works with no key. Unsplash, Pexels and Pixabay work with your own free key, which stays in your browser. The Claude viewer blocks outside requests, so search only works in a normal browser tab or an exported copy.

Licence details for each are in `LICENSES/README.txt`.

## Phones

On screens narrower than 760px, the menu moves to a bottom bar and panels slide up as a sheet that covers only the lower half, so the page stays visible. Projects open in the Phone view. Tap a section or element to select it, tap selected text again to type, and use **Edit** on the selection label for its settings.

## How it is built

| File | What it holds |
|---|---|
| `lib.js` | Assets, themes, fonts, the section and element catalogue with their renderers, the site CSS, the scroll runtime, templates and `exportHTML()` |
| `app.js` | The editor: canvas, overlay handles, library drag and drop, inline editing, inspector, history, preview, export |
| `index.html` | Editor shell and its CSS |
| `img/`, `fonts/` | Ridanza pack images and the Anton and Inter fonts (OFL) |

A site is one JSON document: `site → pages[] → sections[] → elements[]`. Sections use the same
`{id, type, props}` shape as `web-stacker-schema/types.ts`, plus `elements` and `anim`.
Free elements live on a 1200 px grid inside their section and scale with it through container
query units; below 700 px they stack in reading order (top to bottom), like Canva's "resize for mobile".
The same `RUNTIME()` function drives the preview and the exported page: pinned depth scenes
(title between the photo and the rider cut-out), the 3D phone tour, parallax, entrance animations,
count-up stats, carousel arrows, product thumbnails, nav progress bar and the demo form.

## Licences

- Ridanza photos, app screens and cut-outs: "all rights reserved by their owner, included only as an
  example; replace before publishing" (pack licence). Fine for this private prototype; swap them before any public site.
- Overlay code and markup: MIT. Fonts: SIL OFL 1.1. Copy text: CC0.
- The builder code here is new; it reimplements the Ridanza scroll effects rather than shipping `v2t-*.js`.

## Common layouts behind the new templates

- **Online shop**: announcement bar, header with search and cart, hero, perks (shipping, returns, secure checkout),
  product grid with filter chips, shop by collection, reviews, shipping FAQ, discount sign-up, footer.
  Follows common e-commerce homepage guidance: prominent search, categories surfaced early, few promos above the fold.
- **Vlog**: featured latest episode, episode diary list, video grid, newsletter sign-up, footer with sponsorship links.
- **Link in bio (social)**: avatar, handle, bio, follower stats, follow button, stacked link buttons, square photo feed, highlights.
- **Video channel**: banner, round avatar with subscribe button and tabs, featured video, shorts row, latest and popular grids, about.
All copy, prices and numbers in these templates are labelled samples.
