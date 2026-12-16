# Read. Sing. Pray. artwork (Round 3 v4, pass 7b)

This is new illustrated artwork for the **Read. Sing. Pray.** (at home) side of the site, drawn in the same visual family as the *We Worship Together* art. It replaces these files:

- the photoreal family photos (`photo/family-pray-close-*`, `photo/family-pray-table-*`)
- the candlelight film poster (`read-sing-pray-film-poster.webp`)
- the RSP product photos (`photo/stickers-photo-rsp-*`, `photo/bottle-rsp-*`, `photo/bookmark-photo-rsp-*`)
- `grandparent-card.svg`

**Nothing here is wired into pages yet.** The next pass places the art.

## Style
- Warm cream and ivory walls with dry-brush streaks.
- Honey and amber light from a window or lamp, sage and olive, warm wood browns, soft slate blues and rosy blush.
- No outlines: shapes are defined by tone, with soft gradients and a light paper grain.
- Closed or downcast eyes and soft blush; families are grouped close together.

- Pass 7 adds painterly depth to bring the set up to the WWT finish:
  - **Form shading:** soft core shadows and a warm rim light on faces, hair and clothing; fabric folds.
  - **Hair and faces:** hair is built from individual locks with highlights. Faces have brows, lashes on closed eyes, and a hint of nose and mouth.
  - **Light:** cast shadows on tables and walls; window shafts and lamp bloom.
  - **Depth and texture:** a hazed, slightly blurred background for depth of field, and dry-brush texture on the figures.
  - **Arms:** every visible hand is attached to a drawn sleeve and arm.

- Pass 7b reworks the **figures** in the four family scenes (hero, film poster, sing, pray) and in the sticker and bookmark vignettes, after the art director noted they looked stiff next to WWT:
  - **Staging:** tight mid-shots instead of a line-up. The table, coffee table or quilt crops everyone at chest or waist height. Figures overlap in depth, with a child in front of a parent's shoulder. Heads sit at varied heights and turn toward the focal point (the open Bible, the hymnal or the folded hands). Torsos lean in.
  - **Proportions:** larger storybook heads (kids larger again), soft sloping shoulders, and torsos that taper, with tension folds from the armpits.
  - **Faces:** a warm projecting nose with a nostril and shadow under the tip, a jaw shadow, heavier lowered lids with lashes, brows, blush clipped to the face, and side-swept fringe caps so the hair frames the face. There is a hair rim light from the key light, and curly hair is now one soft shaded mass with curl marks.
  - **Hands:** no mittens. Hands are built from a palm, four plump overlapping fingers in 2–3 tones with division lines and nails, and a separated thumb. Poses are hold, grip, mug, drape, point, rest, folded (interlaced) and palms-together. Most hands hold something (a mug, the Bible page, the hymnal edge with only the thumb in front, a guitar, a shoulder) or are hidden.
  - **Arms:** bent sleeves with a fuller upper arm, elbow creases and a cuff. They fade into the body at the shoulder (no cut edge) and cast a contact shadow onto the body.
  - **Atmosphere:** a slight warm overall grade, a softer and more cropped background, and one key light per scene that rims the figures.

Full notes are in `/tmp/art/style-notes.md`, and the pass-7 critique is in `/tmp/art/critique.md`. The generator scripts are in `/tmp/art/tools/v2/`; a copy is in `/workspace/family-worship-preview-tools/art-pass7b/`. `kit2.py` is the light and room kit, and `kit3.py` is the pass-7b figure kit. Scene scripts: `hero3.py`, `poster3.py`, `sing3.py`, `prayscene3.py` and `rewards3.py`. Run `build7b.py` to regenerate the six changed SVGs and their WebPs, and `final_sheet7b.py` for the review sheet. The untouched pieces still come from `build.py` (pass 7).

## Technical notes
- **Format.** Every file is hand-built vector SVG, with no embedded raster images. Text is outlined to paths from Fraunces, so it needs no font.
- **Textures and light.** Grain and brush textures are `feTurbulence` filters, form shading uses clipped `feGaussianBlur` shapes, and light and shadow passes use `mix-blend-mode` (screen and multiply). The scene pieces therefore cost noticeably more to render than flat SVG, but a 2× render in headless Chrome still takes only a couple of seconds.
- **Accessibility.** Each SVG carries a `<title>` and `<desc>` that can be reused as alt text.
- **WebP variants.** The eight `rsp-*` scenes each have WebP exports at 480, 800 and 1200 px wide. They were rendered at 2× in headless Chrome, then downscaled with Pillow at quality 82.
- **Which to use.** Use the WebP files in `<img srcset>` for the scenes. The SVGs are the masters, and are also fine at small sizes or for print. The spot illustrations are light enough to use as SVG directly.

## Files

| File | Size | Canvas | Intended placement |
|---|---|---|---|
| `rsp-hero-table.svg` | 287.6 KB | 1600×1000 | **Main "At home" image** for the /tonight hero and the hub's "At home" panel. A storybook mid-shot of a family of 5 crowded round the open Bible, with the table edge at chest height. Dad reads aloud, his hand holding the page open. The son, tucked in front of Mom's shoulder with her hand on it, points at the verse. The little sister leans in front of Dad's shoulder with her hand on the page. The teen (cropped at left) cradles a mug. Every head turns toward the Bible. Plates and the phone basket sit at the edges. The room (pendant lamp, dusk window, shelves) is cropped tighter and softer behind them. Faces and gestures read at 480 px. Replaces `family-pray-table-*`. |
| `rsp-hero-table-{480,800,1200}.webp` | 13.9 / 26.8 / 45.7 KB | 16:10 | Raster versions of the above for `srcset`. |
| `rsp-film-poster.svg` | 332.7 KB | 1600×900 | **Poster frame for the Read. Sing. Pray. film.** A cinematic dusk still, distinct from the hero: the same restaged family **prays** after the reading. Heads are bowed, the teen and son have their hands folded on the table, Dad's hands are folded on the closed Bible, and the little sister's palms are together under her chin. The room is lit only by the pendant lamp, with long wall shadows, a starry window and a deep vignette. The cream `read. sing. pray.` wordmark and "A little every day" sit top-left. The family is in the lower third, so the frame centre (800, 450) falls on quiet lamp-lit wall and the HTML play button can sit dead centre. Replaces `read-sing-pray-film-poster.webp` and should also serve as the base for new RSP OG images and pins. |
| `rsp-film-poster-{480,800,1200}.webp` | 11.0 / 21.1 / 45.4 KB | 16:9 | Raster versions. |
| `rsp-sing.svg` | 187.0 KB | 1200×900 | **"Sing" step** in How it works, the Night cards and the sing section. A second family in a sunlit living room, as a mid-shot cropped by the coffee table. An East Asian mom and her daughter (tucked in front of Mom's shoulder) share one hymnal, their fingers behind it and thumbs on the pages. The son leans over the sofa back with his hand on Mom's shoulder. Dad, turned toward them, plays guitar; its neck leads back to the hymnal and his fretting hand is hidden behind his daughter. Music notes glow in the window light. |
| `rsp-sing-{480,800,1200}.webp` | 13.9 / 26.2 / 50.0 KB | 4:3 | Raster versions. |
| `rsp-pray.svg` | 171.8 KB | 1200×900 | **"Pray" step** and bedtime or evening prayer content (prayers page, Night cards). A close mid-shot: a **single mom** sits on the edge of the bed and leans in over her son, her hand on his shoulder. The son folds his hands (palms together). His toddler sister snuggles against him with her head toward his shoulder and her hands clasped on the quilt. The quilt's top fold covers all three at chest height, and every head is bowed. The room has a honey bedside lamp, a starry window, paper stars and a teddy. Replaces `family-pray-close-*`. |
| `rsp-pray-{480,800,1200}.webp` | 11.9 / 25.3 / 54.1 KB | 4:3 | Raster versions. |
| `rsp-read-close.svg` | 70.3 KB | 1000×1000 | **"Read" step**, the **Night 1 card** and other square card thumbnails. A close-up from above: a parent's hand (sage cardigan sleeve) traces a line and a child's small hand (ribbed mustard sleeve) follows along, both on an open Bible in lamplight. The mug, sprig and glasses are out of focus. |
| `rsp-read-close-{480,800,1200}.webp` | 15.7 / 31.8 / 70.6 KB | 1:1 | Raster versions. |
| `rsp-grandparent.svg` | 110.8 KB | 1000×1000 | **Grandparents content** (prayers page, the bookmarks gallery's grandparent card). A **grandmother** with silver hair, glasses and pearls sits in a rose armchair. Her arm runs across her grandson's shoulders, and he holds a small prayer card in both hands. Both have heads bowed. There's a cable-knit throw, tea, a lace window and family photos. Replaces `../grandparent-card.svg`. |
| `rsp-grandparent-{480,800,1200}.webp` | 11.9 / 22.4 / 47.0 KB | 1:1 | Raster versions. |
| `rsp-sticker.svg` | 280.4 KB | 800×450 | **Reward ladder: sticker sheet thumbnail.** A die-cut sticker sheet on a wooden table with a family-at-table sticker (the pass-7b restaged hero family, reframed so every head fits the die-cut) and read., sing. and **pray.** stickers. The pray. sticker shows clear praying hands that match `spot-praying-hands`. There are also phones-away basket, star and heart stickers, one corner peels, and every sticker has a sheen. Replaces `photo/stickers-photo-rsp-*` (same 16:9 ratio). |
| `rsp-sticker-{480,800,1200}.webp` | 13.3 / 26.6 / 53.6 KB | 16:9 | Raster versions. |
| `rsp-bookmark-mock.svg` | 305.1 KB | 720×1280 | **Reward ladder and /bookmarks gallery: bookmark thumbnail.** A green RSP bookmark with a gold tassel resting on an open Bible in lamplight, with reading glasses nearby. It has the pass-7b hero family in an arched window and the front copy ("A little every day. Read. Sing. Pray. Make God's Word part of their childhood."). Replaces `photo/bookmark-photo-rsp-*` (same 9:16 ratio) and can also stand in for `photo/bottle-rsp-*` in the ladder. |
| `rsp-bookmark-mock-{480,800,1200}.webp` | 24.0 / 50.3 / 122.9 KB | 9:16 | Raster versions. The 1200 one is large, so prefer 480 or 800 for thumbnails. The SVG is within the ~350 KB limit, but use the WebPs on pages. |
| `spot-bible.svg` | 7.6 KB | 320×320 | Spot illustration: an open Bible on a table with a ribbon and a sprig. For the "Read" icon, print pages and How it works. |
| `spot-hymnal.svg` | 6.4 KB | 320×320 | Spot illustration: an open hymnal with rising notes. For the "Sing" icon, print pages and How it works. |
| `spot-praying-hands.svg` | 14.9 KB | 320×320 | Spot illustration: hands folded in prayer (front view with stacked fingertips and thumbs; redrawn in pass 7 to match the sticker), with sleeves and cuffs. For the "Pray" icon, print pages and How it works. |
| `spot-basket.svg` | 6.1 KB | 320×320 | Spot illustration: phones set aside in a woven basket. For the "put phones away" tip, How it works and the print checklist. |

Spots have a transparent background outside a soft cream blob, so they sit on any light surface.

## Representation across the set
- **Hero, poster, sticker and bookmark:** a two-parent family of five (the sticker and bookmark crops omit the teen). Dad has deep brown skin and a beard, mom has fair skin and chestnut hair. The kids are a teen daughter (medium skin, long straight hair), a son (medium skin, curls) and a little daughter (tan skin, puffs).
- **Sing:** an East Asian mom, a dad with light skin, and two children.
- **Pray:** a single mom with brown skin, her son and her toddler daughter.
- **Grandparent:** a Latina grandmother and her grandson, who has brown skin.

## Pass 7b: honest remaining gaps vs WWT
- The figures now stage, overlap and hold things like WWT's, but they're still vector shapes with clean edges. WWT's brushwork, loose hair wisps and lost-and-found edges are only approximated.
- Short-hair styles (Dad's crop and quiff, the boy's cut, the bob) still read a little helmet-like next to WWT's windswept hair.
- Faces are 3/4 views with a projecting nose. WWT uses stronger near-profiles with longer noses, so ours stay rounder and softer.
- `rsp-read-close`, `rsp-grandparent` and `spot-praying-hands` were not part of this pass and still use the pass-7 kit.

## Placement (pass 8, done)
- **Pages:** the hub hero (`rsp-hero-table`, LCP with `fetchpriority="high"`) is paired with the WWT `church-welcome` inset, and the "At home" door card uses `rsp-sing`. /tonight has the hero (`rsp-hero-table`), a `spot-bible` overlay card, the Night 1 card (`rsp-read-close`), the How-it-works steps (the four spots), the film poster (`rsp-film-poster`, with the play badge moved onto the lamp-lit wall) and the "why" figure (`rsp-pray`). /prayers has the `rsp-pray` hero, a `spot-praying-hands` overlay and `rsp-grandparent`.
- **Reward ladders and gallery:** the thank-you reward ladders use `rsp-bookmark-mock` and `rsp-sticker`. /bookmarks uses the same two pieces, a crop of the round family sticker for the water-bottle tile, and `rsp-grandparent` for the Grandparent Pack.
- **Other pages:** /churches has a home + church pair (`rsp-hero-table` with WWT `church-pew`), and /emails has header art on the welcome emails. /style has a new "Illustration" section showing the whole set, and the 404 page uses `spot-bible`.
- **Bookmarks and print:** `../bookmark-rsp-front.svg` now inlines `spot-bible` (IDs prefixed `sb-`). The print bookmark uses `../print/spot-bible-on-olive.jpg`, a 400 px pre-render; it keeps the PDF small, because Chrome rasterizes the SVG filter layers at 300 ppi.
- **Derived assets:** regenerated from the SVG masters: `../og/{hub,tonight,prayers}.png`, `../pins/{night-1,prayer-cards}-pin.png`, `../../downloads/announcement-slide.png`, the print thumbnails and PDFs. The Sunday pin and OG image use WWT art and were left as they were.
- **Deletions:** the replaced photo, poster and SVG files have been deleted, together with the old cartoon `photo/sticker-sheet-*`.
