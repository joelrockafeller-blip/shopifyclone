# DESIGN.md: Shopify admin clone

The record of everything measured from the live Shopify admin, Polaris and videos. Each value says where it came
from. Guesses are marked `ASSUMED:`; things that couldn't be read are `UNVERIFIED`.

## Status

| Screen | State |
|---|---|
| Shell (sidebar, top bar) | Built from live at 1920x945 (2026-11-28); other widths not yet checked |
| Home (onboarding cards, Sidekick box) | Built from live at 1920x945 (2026-11-28); other widths not yet checked |
| Products list | Built from live at 1920x945 (2026-11-28); narrow widths ASSUMED (table just shrinks) |
| Product page (Nimbus Arc Lamp) | Built from live at 1920x945 (2026-11-28); editor/side icons ASSUMED |
| Global search (Ctrl K) | Built from live at 1920x945 (2026-11-28); results list ASSUMED |
| Orders, Discounts (empty states), Customers, Markets | Built from live at 1920x945 (2026-11-28) |
| Growth, Content (Metaobjects), Finance | Look-alike from live screenshots (deep pages; numbers approximate) |
| Analytics | Built from live (card grid measured 2026-11-28); inner charts look-alike |
| Settings > General (+ settings menu, condensed rail) | Built from live at 1920x945 (2026-11-28) |
| Products > Collections, Inventory | Built from live at 1920x945 (2026-11-28) |
| Drafts, Gift cards, Transfers, Purchase orders, Companies, Blog posts | Empty-state cards with live's art (art y109 checked on Drafts; others ASSUMED same card) |
| Shipping labels, Abandoned checkouts, Segments, Menus, Files | Built from live at 1920x945 (2026-11-28) |
| Online Store (themes) | Look-alike: live renders it in an embedded app frame that can't be measured |
| Other 18 settings pages | Look-alike from live's section/card structure (deep pages) |
| Attribution, Autopilot, Campaigns, Catalogs, Rollouts, Credit, Payouts, Bill Pay, Reports, Live View, Pages, Agentic | Look-alike from live screenshots (deep pages), live's art where readable |
| Unknown addresses + Online Store > Preferences | Live's 404 page (art 240px at 716, 260) |
| Agentic > Knowledge base | Plain titled page (ASSUMED; not studied) |

## Starting point

- `index.html` and `assets/nimbus-arc-lamp.png` came from a ChatGPT draft (`Downloads\shopify-admin-demo-site\dist`,
  2026-11-17). Its `.openai/hosting.json` was left behind: this clone stays local.
- ASSUMED: everything in the draft (colours `--rail #0b0b0c`, `--green #32c52d`, Inter font, 307px sidebar, 18px nav
  text, 40px nav rows, 13px radius). Replace each with live's number as it is measured.

## References

- Live admin: needs a free dev store the user signs in to. Not available yet.
- Polaris: https://polaris-react.shopify.com and its GitHub repo (tokens, icons, components).
- Videos: YouTube admin walkthroughs via `agent-reach youtube search` / `subtitle`.
- Help Center: https://help.shopify.com

## Widths to check

1920, 1440, 1100, 1000, 800, 600, 390. The live admin can't be framed (X-Frame-Options) and the window wouldn't
resize, so breakpoints were read from live's own CSS (2026-11-28):
- Frame: desktop at min-width 48em (768px). Below it live uses a mobile frame: see "Phone frame".
- Sidebar width stays 220 (`--nav-expanded-inline-size`) at every desktop width.
- Home is a container (`home-next-content`, the scroller's content box). Card grid max-width 936; at <=900px it is 2
  columns (cards span 1, the orphan card is half width and centred); at <=768px the heading gets 16px side
  padding; at <=630px 1 column with 32px side padding. ASSUMED: 32px side padding in the 2-column tier.
- Card art keeps live's 286px composition centred when cards are wider than 300.

## Sample store

- Name "My Store". One product: Nimbus Arc Lamp, Demo Goods, Active, 25 in stock, $89.00 (from the draft).

## Standing rule: sleep mode

When the user says "sleep mode": keep cloning without asking, in this order: Home, Products, Orders, Customers, then
the rest of the sidebar. Decide what is worth cloning (primary list pages pixel-matched; deep settings pages
look-alike). Assume and mark `ASSUMED:`. Check sizes and fonts against live, test, commit each screen.

## Assets and font (not downloaded)

- Font: live's own stylesheet `https://shopify-assets.shopifycdn.com/static/fonts/shopifyinter/v0/styles.css`
  (ShopifyInter variable, 100-900) is linked directly. It loads cross-origin from 127.0.0.1. Body uses
  `font-feature-settings: "calt" 0`.
- Images (logo, card art, payment marks) are linked from Shopify's CDN at the URLs live uses. Nothing was saved
  into the repo. If the CDN ever drops a file, it shows as a gap.

## Shell (live, 1920x945)

- Frame `#0a0a0a`. Base text ShopifyInter 13px/20px, letter-spacing -0.13px, colour `#101010`.
- Sidebar 220px. Logo 21x24 at (20, 17.5). Collapse button 32x30 at (180, 17), radius 12, colour `#dcdcdc` at 0.7.
- Search pill: button (0, 54) 220x36, padding 8px 20px, gap 6. Drawn box (::before) x14 w192 h29 top 3.5, radius 13,
  `rgba(255,255,255,.19)` plus inset highlights. Icon 20x20 at x20, "Search" at x46, "Ctrl K" ends at x196.
  Text `#a6a6a6`.
- Items: 30px rows from y100, link x12 w198, radius 12, padding 1px 4px 1px 8px. Icon box 16x20 at x20, colour
  `#8c8c8c` (active `#fcfcfc`), stroke 1.5. Label at x46, 13px weight 450 `#dcdcdc`, letter-spacing -1%; active
  label weight 500 `#fcfcfc`. Highlight pill x14 w192 h29 radius 13: hover `rgba(255,255,255,.06)`, active
  `rgba(255,255,255,.11)` plus inset highlights.
- Order: Home, Orders, Products, Customers, Growth, Discounts, Content, Markets, Finance, Analytics (y100-400);
  "Sales channels" header y412 (24px, 12px/500 `#a6a6a6`); Online Store y438, Agentic y468 (filled mask icons);
  "Apps" header y514. Settings y870. Store row y900: button x14 w93.6, avatar 20x20 `#ffd607` text `#433200`,
  "My Store" x46 13px/450; bell 28x30 at x180, badge 14.3x12 at (190.7, 904) `#c70a24`, 8px/600 white.
- Text widths of every label match live within 1px (ShopifyInter loaded).
- Main surface: x220 y4 1696x937, radius 16, white. Scroller client width 1686 (10px scrollbar).
- Top bar: "Ready to sell" pill (236, 20) 121.5x32 radius 9999, padding 6 12 6 6, letter-spacing normal; dot ::before
  green `#3ad501` with 4px ring `rgba(58,213,1,.15)` (ASSUMED: dot 8px). Hover shows a card 320 wide, radius 20,
  that wraps the pill (user's captures 2026-11-28): the pill stays visible at its top-left in a grey capsule, then
  "You can sell, but your store isn't public" (14px/600), the body line (13px `#4a4a4a`) and a glossy dark
  "Launch store" button (#303030 with a light gradient at the bottom, 12px/650). Wording is live's status message.
- "Questions? (844) 982-1186": number 12px/600, ends at x1890 (16px from the scroller edge), y28.
  ASSUMED: "Questions?" 12px `#616161`, number underlined.

## Home (live, 1920x945)

- Hero h1 at y132, 600 wide centred on the scroller (centre x1063): 28px/500, line 33.6px, letter-spacing -0.7px.
  Line 1 text 873.3-1252.8, line 2 838.5-1287.6. "My Store" has a 2px dotted underline right under the letters
  (offset 2px; user's capture 2026-11-28).
- Sidekick box (753, 227.2) 620x104, radius 26, white, layered 1px ring shadow. Textarea at +12/+2, 596x60, padding
  12 0 8 2, suggestion `#757575`. Bottom row at +64: character 22x22 at
  x765, Recents pill (1161.7) 82.3x24 12px/500, 1px `#d0d0d0` divider, then +, mic and voice buttons 28x28 at
  1269/1301/1333.
- Cards grid at y403.2: 6 columns of 142, gap 16, padding 0 2 (936 wide, centred). Cards span 2 columns:
  300x344, radius 20, padding 7, shadow `0 0 2px rgba(0,0,0,.24)` + three soft 2% shadows. Fourth card sits under
  the middle one (y763.2).
- Card media 286x140 radius 12 `#f5f6f7` with live's grey texture and an inset 10px shadow. Title 15px/500 line
  18.75 at y562.2; body 13px line 17.875 `#707070` at y586.9; white pill button (28 tall, 12px/500) at the card's
  bottom-left (616, 700.2). Hidden dismiss button 24x24 top-right of the media shows on hover.
- Card art is rebuilt from live's positions (theme cards, payment badges, domain bar, shipping box). Card copy is
  our own wording.
- Sidekick suggestion (live, user's screen recording 2026-11-28): the box's grey line changes every 3s, in order
  "Customize my current theme", "Which theme should I use?", "What themes are popular?", "Help me choose a theme",
  then repeats (ASSUMED: only these four were seen in the 11s clip). The old line fades out in ~0.1s; the new one
  comes in blurred (~4px) and sharpens over ~0.25s, in the same spot. Drawn as `#sidekickHint` over the textarea
  (a placeholder can't blur) and hidden while the box has text. "My Store" keeps its dotted underline (the same
  recording shows it).

## Sub-navigation (live)

- When a section is open, its sub-pages appear as 30px rows right under it (no icon, label at x46, `#a6a6a6`,
  weight 450) and everything below moves down. Lists read from live's links: Orders (Drafts, Shipping labels,
  Abandoned checkouts), Products (Collections, Inventory, Purchase orders, Transfers, Gift cards), Customers
  (Segments, Companies), Growth (Attribution, Autopilot, Campaigns), Content (Metaobjects, Files, Menus, Blog
  posts), Markets (Catalogs, Rollouts), Finance (Credit, Payouts, Bill Pay), Analytics (Reports, Live View).
- ASSUMED: an active sub-page row uses the hover fill and white text.

## Products (live, 1920x945)

- No status bar: the "Ready to sell" bar is Home only. Page padding 12 top, 16 left; content 1660 wide.
- Header at y16, 28 tall: product icon 20x20 at x236, "Products" 13px/500 letter-spacing -0.26px at x264.
  Right: white pill buttons View as (eye icon), Import, Export, More actions (chevron), then the dark
  "Add product" (radial highlight + inset shadows). All 28 tall, 12px/500 letter-spacing -0.12px, gap 6,
  ending at x1896.
- Metrics strip y57, 68 tall: "30 days" range button 128 wide with a `#f2f2f2` right border (calendar icon,
  12px text); three metrics 450 wide from x384: heading 13px/600 with a 2px dotted `#ddd` underline at y71.2,
  value 13px/600 at y95 ("No data" and the "C" grade are 400). ABC metric has a 50.5x2 `#13acf0` bar at y113.
- Filter card y141, 1660x36, radius 12 (card shadow): "All" view select, search icon and "Search and filter",
  columns button (`#606060`) at the right.
- Table: header y189, 31 tall, `#f7f7f7`, radius 10 at the ends, 12px/500 `#4a4a4a`. Columns 36 (checkbox),
  48 (image), 383 (Product), six of 191.5 (Status, Inventory, Category, Channels right-aligned, Product type,
  Vendor), 44 (actions). Cells padding 6. Rows 48 tall; thumbnail 36x36 radius 10 with a 1px 8% ring; name
  13px/500; success badge `#b3f782` text `#214b03` 12px/500, radius 8, padding 1 6; critical text `#ce1f18`.
  Eye button shows on row hover. Sort arrows are hidden until hover (header keeps their space).
- Sample row copied from the dev store: Nimbus Arc Lamp, Active, 0 in stock, Desk Lamps, 3 channels, My Store.
- Floating Sidekick (all pages but Home): 376x50 at (882, 879), radius 28, 1px 8% border, shadow
  `0 10px 24px rgba(0,0,0,.08)`; placeholder "Work with Sidekick" `#757575`; +, mic, voice, divider, panel button.

## Section pages (live, 1920x945)

All section pages share the Products header (icon + 13px/500 title at y16, actions at the right) and the
floating Sidekick. Content opens on its Metaobjects sub-page, as live does.
- Orders: empty-state card (236, 73) 1660x450 radius 20 with the card shadow; art 226x226 (live's
  `empty-state-orders` SVG) at y109; heading 15px/500 line 22 at y335 (400 wide, centred); body 12px line 18
  letter-spacing -0.06; dark button "Create order" (12px/600) at y415; "Learn more about orders" 28px link at
  y543. Our own body wording.
- Discounts: same card, 420 tall, art at y93; header has a tinted button (`rgba(0,0,0,.03)`, ASSUMED label
  "Export") and "Create discount".
- Customers: header Export / Import / Add customer. Segment box (236, 57) 1660x52 radius 12 with the Sidekick
  shadow and "Describe your segment" `#757575`; search card at y125; empty result: search icon at (1056, 230),
  heading 15px/500 at y259, body 13px `#4a4a4a` at y290.
- Markets: header Graph view / Create market. Table surface (236, 57) 1660x174 radius 20, 1px `#ddd` border;
  filter row 46 tall; header row y104 36.5 tall `#f7f7f7` with columns 370.4 / 211.7 / 529.1 / 458.6 / rest;
  United States row (globe, Active badge, flag from live's CDN, shipping button); "Create International Market"
  row `#ede6fe`. ASSUMED: icon shapes for graph, globe, truck, filter, sort, sidebar toggle.
- Look-alike pages follow live's screenshots: Growth (autopilot banner with live's image, Marketing performance
  chart, Sessions card), Metaobjects (count cards, Recent entries, empty definitions list), Finance (760 + 280
  columns, payout balance, "Start getting paid" with live's image; legal text is ours), Analytics (date pills,
  four KPI cards, sales chart, breakdown list, three small cards). Charts are flat $0 lines like the empty store.

## Search overlay (live, Ctrl K or the sidebar pill)

- Scrim `rgba(0,0,0,.71)` over the whole window (fades in). Box 648x480 centred in the window (636, 232.5),
  radius 24, layered shadow + 1px 8% ring.
- Field row 61 tall with a `#f2f2f2` bottom border: search icon at +12, input 13px, filter icon `#606060` at
  the right. Chips at y305.5: Apps, Customers, Orders, Products, Sales channels; 20 tall, radius 8,
  `rgba(0,0,0,.05)`, padding 0 8, gap 8, label 13px/400 `#4a4a4a`.
- Empty body: "Find anything in My Store" 15px centred. Footer 49 tall, top border `#f2f2f2`: "Open" 12px
  `#a6a6a6` and a 20x20 key (radius 4, `rgba(0,0,0,.08)`).
- ASSUMED: typed results (pages + products, arrow keys and Enter) — live's result rows were not captured.

## Measuring lesson

Text inside Shopify's web components (`s-internal-*`) can report the light-DOM parent's style instead of what is
drawn. Confirm font size and weight by matching rendered text widths (e.g. the search chips are 13px/400, not the
12px/500 the slot parent reports).

## Product page (live, 1920x945; click the product name on Products)

- Top bar y16: back button 28 round (chevron at x240), crumb (product icon x276, "Products" 13px/500 `#4a4a4a`);
  once scrolled the crumb adds "/ Nimbus Arc Lamp". Right: View as, Preview, Share, More actions, and a 56x28
  up/down pager (`#a6a6a6` chevrons) ending at x1896.
- Two columns: main x516 w760, side x1324 w280 (48 gap), centred on the 1680 scroller.
- Title 26px/500 letter-spacing -0.52 at y64, Active badge 12px after it.
- Details card y125 760x704.7: labels 13px/500 line 20 then 6px; Title input 728x30 radius 12 (field shadow
  `0 2px 3px -1px 4%, 0 3px 4px -1.5px 4%, 0 0 0 1px 13%`); description editor 728x186 (toolbar 36 `#f7f7f7`);
  Media: image 238.7 square radius 12 with a `#c0c0c0` border, dashed 116.3 add tile; Category row with a
  "1 suggestion" pill (`#ede6fe` / `#20016f`) and a 32px select; help text below.
- Section headings 15px/500 line 22 (Price, Variants, Category metafields, Product metafields, Search engine
  listing), 35px above, 15px below. Cards 16 apart.
- Price card 107: price field 232x30 at +16, then a 45px pill row (top border `#ddd`): pills 28 tall radius 8
  `rgba(0,0,0,.08)`, small value badges. Inventory card 248 (tracked toggle 32x16 black, locations table with
  dotted header labels, adjustment-history footer, SKU / Barcodes / Sell when out of stock pills). Shipping card
  (physical toggle, package select, L/W/H + unit, weight + unit, Ships to / Country of origin / HS Code pills).
- Category metafields: `#ede6fe` surface with "1 suggestion available" + Accept, inner white card with five value
  rows (chips `#f7f7f7` radius 9999) and a grey tag tray (tags 21 tall `#ddd` radius 8, 12px).
- Product metafields card (No metafields pinned + Disclosures tag) and Search engine listing preview (title 22px
  `#1650d0`).
- Side: Status select y88; rules `#e3e3e3` 18px apart; Publishing (All channels), Sales (View details link
  `#005bd3`), Product organization (Type 434, Vendor 506, Collections chips 579.5, Tags 656.9), Theme template
  select y757.9.
- ASSUMED: rich-text toolbar, package, channels, sparkle, edit and adjust icon shapes; our own help wording.

## Settings (live /settings/general, 1920x945)

- Opening Settings condenses the sidebar to a 60px rail: icons at x20 (rows 30 from y100), item pills 32x30 at
  x14; Sales channels and Apps become single icons (rows 430 and 490); bottom: Settings y828, bell y864, store
  avatar y900. Main surface moves to x300.
- Settings menu x61-300: back chevron (79, 20) and "Settings" 13px/600; search backdrop (75, 58) 211x32 radius 13
  `rgba(255,255,255,.29)`; store block ("My Store" 12px/500 at y108, domain 13px/450 `#a6a6a6`, green 28px avatar
  `#25e82b` at x256); 19 links from y157, 28 tall, 30 apart, icon x81, label x107 13px/450 (active 500, white).
  Footer: user avatar, name and email. ASSUMED: active link fill. Privacy: name, email and store domain are
  placeholders (Store owner, owner@example.com, my-store.myshopify.com), never the real account's.
- General page column x708 w784: avatar 32 + "My Store" 26px/500 at y64; "Establishing seller health" pill
  (1297, 64) 195x32. Steps card (708, 109) 784x153 `#f7f7f7` with a white rows card at y157 (dashed circle,
  label, chevron; divider `#f2f2f2` from x760). Section headings 15px/500 at text y295 / 458 / 667; Business
  details card y350 (flag, entity, more button), Store contact details y494 137 tall (two 68px rows), Store
  defaults y703 (Currency display with "US Dollar (USD $)" badge). Backup Region select (724, 829) 752x30.
  Unit system / weight / time zone below are ASSUMED.
- Settings icons (store, plan, receipt-dollar, person-lock, payment, cart, delivery, tax, location, apps,
  channels, domain, cursor, notification, metafields, language, lock, contract) copied from live.

## Online Store (look-alike)

- Live's /themes content is an embedded app (cross-origin iframe), so nothing inside could be measured; only the
  title bar (app icon 18x18 at x236, "Online Store" 13px/500 at x262, Private / Preview store / more buttons) is
  live's. From screenshots: current-theme card ~966x551 centred, with a storefront preview, store domain, theme
  name and date, "Add business details to launch store" pill and Edit theme; Rollouts card ~145 tall; Discover
  themes grid (3 columns, 312px thumbnails, name + "by Shopify" + Add) and an "Explore more themes" card.
- ASSUMED: the storefront preview art and theme thumbnails are drawn shapes (live's are images inside the frame).
  The real store domain is replaced by my-store.myshopify.com. Sub-pages: Pages, Preferences.
- Narrow widths: list tables keep a 980px minimum and scroll sideways; metrics strip clips (ASSUMED).

## Collections and Inventory (live, 1920x945)

- Same header and table as Products, without the metrics strip: filter card y73, table header y121, rows 48.
- Collections: Add collection (dark). Columns 36 / 48 / 392 / 392 / 400 / 392: Title, Products (right, 6px pad),
  Conditions, Sales channels (right, 30px pad). Row: Home page, 1, -, 1.
- Inventory: Stock counts, Export, Import. Columns 36 / 48 / 394 / six of 197: Product, SKU, Unavailable,
  Committed, Available, On hand, Incoming (numbers right-aligned, 24px header pad, last header 52px). Row:
  Nimbus Arc Lamp, No SKU, 0 x5. ASSUMED: collection/inventory title icons.

## Empty-state sub-pages (live art, 2026-11-28)

Drafts (`empty-state-orders-e08317223bd1.svg`), Gift cards (`empty-state-gift-cards-3c9e695f598a.svg`, card 530
tall on live because of an extra physical-cards note: ASSUMED omitted), Transfers (`empty-state-transfers-...`),
Purchase orders (live puts a filter card above the empty state: ASSUMED omitted), Companies (148px art; live has a
banner above: ASSUMED omitted), Blog posts. Our own copy. Shipping labels, Abandoned checkouts, Segments, Files
and Menus are built separately (see "More sub-pages").

## More sub-pages (live, 1920x945)

- Shipping labels: card (599, 89) 934x471.4 centred, padding 32; headline 22px/500 letter-spacing -2% line 28
  (first line 287.6 wide, at y191.7); five 20px bullet rows from y264.7 (icon x631, text x659, 28 apart);
  "Calculate rates" tint button (631, 430.7); live's box art 392x402 at (1110, 121). Our own bullet wording.
- Abandoned checkouts: header adds an "Incomplete" white filter button; card (236, 73) 1660x361.9; heading 22px
  at (554, 149.9); art 125x116 at (1429, 129); `#f7f7f7` footer y300.9 134 tall with "Review email" (554, 382.9).
- Segments: Create segment; search-only filter card with a sort button; columns 36 / 395 x4 / 44: Name,
  % of customers (right), Last activity (sort arrow), Created by (Shopify logo 20px + "Shopify"); rows 38 tall;
  five default segments.
- Menus: URL redirects + Create menu; two 830 columns, no checkbox, rows 33: Main menu, Footer menu, Customer
  account main menu.
- Files: like Settings, the sidebar condenses to the rail and a folder panel opens (Back, Files, New folder);
  main x300; filter y57; columns 36 / 44 / 339 / 272 x4 / 72. Our sample file is nimbus-arc-lamp.png (live's
  file name is the store's upload id).
- Icons from live: package, order-batches, barcode, shield-check-mark. ASSUMED: cart-abandoned, person-segment,
  menu-horizontal, arrow-down, file, folder-add.

## Settings pages (look-alike)

Plan, Billing, Users, Payments, Checkout, Customer accounts, Shipping and delivery, Taxes and duties, Locations,
Apps, Sales channels, Domains, Customer events, Notifications, Metafields and metaobjects, Languages, Customer
privacy and Policies follow live's order of sections and cards (all 784 wide in the General column, headings
15px/500, nav rows with chevrons, tables with a `#f7f7f7` header). Much of live's text sits inside web
components, so rows use our own short descriptions. Placeholders: bill number 100001, owner@example.com,
my-store.myshopify.com, shopify.com/my-store/account. Users and Customer privacy didn't load on live: ASSUMED.

## Phone frame (< 768px, read from live's CSS 2026-11-28; the window could not be resized to view it)

- Sidebar hidden. Main fills the window down to the nav-bar reserve: 56px (`--p-space-1200` + `--p-space-200`
  + safe area).
- Floating controls 12px from the bottom: Search FAB (56px circle, white) at left 12, Sidekick FAB at right 12, and
  between them a white nav capsule `min(15.5rem, 100% - (56 + 20) * 2)` wide (238 at 390px), items 44 tall,
  icons in 80% secondary grey, selected item `color-mix(icon 6.25%, white)`.
- Menu opens the sidebar as a drawer `min(22.5rem, 88vi)` wide; the page moves right by that + 4px, scales to
  0.925 with a 48px corner and a 0.7 dark scrim. Tapping the scrim or a link closes it.
- ASSUMED: capsule items (Home, Orders, Products, Menu), FAB/capsule shadow, main bottom corners 24px, page
  actions collapsing to the primary button, 12px page side padding.

## Last sub-pages (look-alike, live screenshots 2026-11-28)

- Real addresses (from live's sidebar): Attribution /growth/attribution, Autopilot /growth/autopilot, Campaigns
  /growth/campaigns, Catalogs /catalogs, Rollouts /rollouts, Credit /credit, Payouts /payments/payouts, Bill Pay
  /finance/billpay (opens an "Install app" permission page), Reports /analytics/reports, Live View
  /analytics/live, Pages /pages, Agentic /apps/agentic (sub-page Knowledge base).
- Live art used: `empty-state-catalog-35a29b528192.svg`, `vesna-home-a-d0f8a6bf362d.webp` (Rollouts),
  `credit-card-animation-front/back` SVGs (Credit), `error-404-816fa4ed252d.svg`. ASSUMED drawings: Campaigns
  folder art, Payouts cards, Live View globe (live's is a WebGL hex globe), Rollouts timeline bars.
- Credit's card art on live prints the account holder's name; ours shows no name.
- Reports list: the 22 default Shopify reports seen on live (Acquisition / Behavior), Created by Shopify.
- Online Store > Preferences returns live's 404 page in this store, so ours does too. Any unknown address shows
  the same 404 (live: "There's no page at this address", our copy of the wording is live's UI message).
- Bill Pay: the Install button does nothing (never installs anything).

## Working admin (ours; ASSUMED flows)

The clone now works, not just looks right. Data lives in `store.js` (localStorage key `shopify-clone-store-v1`,
starting from the dev store's one product) and is kept in this browser across reloads.
- Products: the list is built from the data. Add product (#product/new) and the product page are editable
  (title, description, price, on-hand stock, status, type, vendor, category for new products); any edit shows a
  dark "Unsaved product" save bar with Discard / Save; a blank title is refused. Delete product (bottom of the
  page) asks to confirm. Search, the products filter, Inventory and the product pager follow the data.
- Draft orders (#draft/new, "Create order"): product, quantity, discount code and customer email with live totals;
  Save draft, or Mark as paid to create order #1001, #1002, ... Paying lowers stock, adds the customer and counts
  a discount use. Orders list and order page (Mark as fulfilled). Customers list and customer page.
- Discounts (#discount/new): code + percentage off the entire order; list with status and uses; delete.
- Analytics' headline numbers (gross sales, orders, fulfilled) and sales breakdown follow the orders.
- Settings > General has "Reset sample data" (ours, not on live) to go back to the starting store.
- ASSUMED, not checked against live (editing the real store was avoided): the save bar, toast, forms, order page
  and confirm dialog look. They reuse measured parts (cards, fields, pills, badges, buttons).

## Store setup pages (ours; ASSUMED flows, 2026-11-28)

The user wants the basics for setting up a store to work. `setup.js` makes these pages read and write `store.js`
(new lists `collections`, `giftCards`, `files`, `menus`, `posts`, `pages`; data saved before they existed gets the
seeds below). List pages keep live's measured tables; the edit forms reuse the product / draft order card and field
styles (ASSUMED, not read from live). Classes use the `su-` prefix (Settings already owns `st-`).
- Collections (#collection/new, #collection/<id>): title, description, pick products; save, delete. Seed: "Home
  page" with the lamp, as on the dev store.
- Inventory: the On hand column is a number field; Enter or leaving it saves the product's stock.
- Gift cards (#gift-card/new): code (random 16 characters, editable, at least 8), initial value, optional
  customer email. The list shows the last four characters, status, balance; deactivate/activate and delete.
- Files: "+ Files" or dropping files on the page uploads them (kept in the browser as data URLs, 2 MB limit per
  file); delete. References count products using the file. Seed: the lamp image.
- Menus (#menu/<id>, #menu/new): title and items (label + link), add and remove items. Seeds: live's Main menu,
  Footer menu and Customer account main menu with their items.
- Blog posts (#blog-post/new) and Pages (#page/new, under Online Store): title, content, Visible/Hidden; save,
  delete. Seeds: live's two pages (Your Privacy Choices, Contact). Empty states keep live's art and copy.
- Not made working: Metaobjects, Purchase orders, Transfers, Segments, Companies, Markets and Finance stay as built.
- Test: tools/verify-setup.cjs.

## Analytics (live /analytics, 1920x945, read 2026-11-28)

`analytics.js`. Live draws the page inside shadow DOM (read by walking shadow roots). Scroll content is 3,243 tall.
- Header: "Refreshed today at <time>" (the current time); pills "Today" (a small dark dot on its top-right corner),
  yesterday's date, "$ USD $". Pill text y63.
- The title bar is sticky: a 52px white band (y4-56 inside the frame, content at y16) that stays at the top while
  the page scrolls; its 1px rgba(0,0,0,.07) bottom line appears only once the page has scrolled. The pills scroll.
- KPI cards from y102: four 403x74 at x236/655/1074/1493; title (16, 18) 13px/600, value 13px/600 at +41, a light
  blue sparkline at the bottom right.
- Grid of 543px columns 16px apart (wide = 1101), 20px corners, 16px padding, titles 13px/600 #101010 at (16, 18)
  with `border-bottom: 2px dotted #ddd`; big values 20px/600. Rows (page y, height):
  192/389 Total sales over time (wide) · Total sales breakdown; 597/254 Total sales by sales channel · Average order
  value over time · Total sales by product; 867/344 Sessions over time · Conversion rate over time · Conversion rate
  breakdown (four columns: Sessions, Added to cart, Reached checkout, Completed checkout); 1227/344 Sessions by
  device type · Sessions by location · Total sales by social referrer; 1587/389 Customer cohort analysis (wide;
  Cohort, Customers, Month 0-7; All cohorts + the last 8 months as a triangle) · Sessions by landing page; 1992/344
  Sessions by social referrer · Total sales by referrer · Performance by marketing channel; 2352/344 Sessions by
  referrer · Total sales by POS location · Products by sell-through rate; 2712/344 POS staff sales total.
- Chart insides (text tops relative to the card): big value (16, 42); plot from y85 to y303 (389-tall card), y170
  (AOV) or y234 (344-tall), ending 20px from the card's right; y labels 11px end 21px left of the plot (plot left 61
  for "$10", 53 for "10", 71 for "100%"), tops at gridline - 8; gridlines #f2f2f2; x labels 14px under the plot,
  centred on hourly points (0-23); legend text 35px above the card's bottom (33 on the 254 card), dots 8px, items
  21px apart. Today's line #13acf0 2px is solid to the hour before now and dotted (0.1 5) through this hour;
  yesterday's is rgba(10,151,213,.5) dashed 2 6 over the full width. Sessions / Conversion have a light bar 38px
  under the plot (ASSUMED size, seen in screenshots).
- Conversion rate breakdown: columns a quarter of the card wide from x16 (labels at 16 / 162 / 298 / 433, the last
  cut to "Completed c…"), label 12px y88, share 14px/500 y106, count 12px/500 y126 + 6px arrow + rate 11px/650
  #616161; 102px #305ee8 bars standing on y328; 1px dividers (ASSUMED colour).
- Total sales breakdown rows: 41 apart from text y57, label x22, value 13px/700 at x436.
- KPI sparkline: 63 x 1.5 at (309, 57).
- Products by sell-through rate: first product's name 11px #70707b at (16, 47); rows of 131px from y64 and y197,
  each on a 1px blue axis; rate 11px at x27 (row centre); a 0% row adds an 11 x 2 #8a8a8a dash at x55.
- Performance by marketing channel, empty: "Direct" 11px #70707b at (16, 52), a 6px #9d9da5 tick at y172 with
  "$0" at (26, 165), legend "Direct".
- "No data for this date range" is centred 13px below the card's middle.
- Empty store (as live): line charts flat at 0, solid up to the current time and dashed after, hourly labels,
  legend today / yesterday; 11 cards "No data for this date range"; Performance by marketing channel shows
  "Direct", "– $0" and a Direct legend; sell-through lists each product as "<title> · Default Title · None".
- With orders (ours, ASSUMED): the range reads "Last 30 days", charts show daily values for 30 days, and the split
  cards draw labelled bars. Sales, orders, returning rate, cohorts and sell-through are computed from the orders;
  sessions are about 38 per order plus steady daily traffic, and device / location / referrer / landing page /
  funnel shares are fixed made-up splits of those. The two POS cards stay empty (the store has no POS).
- Active charts. Live draws its charts with Polaris Viz (Shopify's open-source chart library,
  github.com/Shopify/polaris-viz, MIT; read from a local copy, commit 9ec7b27, nothing copied into the repo):
  - Hover (measured on live): a 1px #cbcbcf guide line snaps to the nearest point; each line gets a 5px-radius dot
    in its colour with a 2px white ring (library: Point, LIGHT_THEME crossHair). Tooltip: #1b1b1b, 5px corners, 8px
    padding, 196 wide (128 tall with two rows); title 12px/600 #fcfcfc; per line an 8px dot (#13acf0 today,
    rgba(10,151,213,.7) yesterday) and the date "Nov 28, 2026, 2:00 PM" 11px #a6a6a6, then the value in a #4a4a4a
    pill (12px/450, 1px 4px padding, 4px corners); rows 12px apart. It sits 24px right of the mouse at the mouse's
    height (measured), flips left near the window's edge, fades in over 300ms and follows over 150ms (library).
    Hours already past list today and yesterday; later hours only yesterday.
  - Keyboard: a chart takes focus; arrow keys, Home and End move between points with the tooltip; Escape hides it.
  - Motion (library constants): on load a line rises from the zero line into its shape, spring tension 140 /
    friction 18; the area under it 120 / 20 clamped; a change of data morphs from the old shape, 190 / 26. Bars and
    funnel bars grow from zero, 140 / 18. Opening the page replays the load; live orders morph in place.
  - Bars (ours, ASSUMED): hovering a bar fades the others to 30% (library's dimming) and shows its value.
  - KPI sparklines (ASSUMED look): with orders, the last 30 days' trend in the 63px slot.
- Live orders (mod menu): a new order every 20-45s; the bell count goes up; Analytics redraws in place (same scroll
  spot, lines morph); Orders, Customers, Live View and Home redraw unless a form has unsaved edits.
- Test: tools/verify-analytics.cjs (positions are live's).

## Mod menu (ours, not on live; user's request 2026-11-28)

`mod-menu.js`, a hidden dark card (top right until dragged), opened with Alt+M or by typing "mod" outside a text field,
the same way as the Rainbet clone's. Settings and the card's spot / open / collapsed / see-through state are kept
in localStorage `shopify-clone-mod-v1`.
- Add orders +5 / +25 / +100, or Fill to a sales target over 7, 30 or 90 days (stops within one order of it).
  Made-up orders are paid, flagged `fake`, get made-up customers (about a quarter are returning buyers), dates
  weighted towards recent days so the sales line climbs, mostly in waking hours. They don't lower stock (ASSUMED,
  so a big month doesn't drive stock negative). Average order (slider) sets the order size: one product, sometimes
  two, quantity to match; an order is never below one item. Already fulfilled (slider) sets the shipped share.
- Analytics follows the orders: once there are orders, Total sales over time and Average order value are drawn as
  daily lines for the last 30 days (ASSUMED look on the measured grid), the date pill reads "Last 30 days", and
  Total sales by product lists the top five.
- Live visitors sets Live View's "Visitors right now" (moving ±10% every 3s unless switched off); Live View's sales
  and orders are today's. Notifications sets the bell badge (0 hides it).
- Store name: saves and reloads; every "My Store" on the page (and the MS initials) shows the new name.
- Clear made-up removes only the menu's orders and the customers they created; Reset store is Settings' reset.
- Test: tools/verify-mod-menu.cjs.

## Home with sales (home-sales.js, 2026-11-29)

The dev store has never sold, so live's selling Home could not be opened. Sizes come from a 2026 admin walkthrough
video (youtube.com/watch?v=bvttW8pBAME, 0:57-1:25) scaled by the one element on screen whose size we measured on live,
the 620px Sidekick box; what each metric means comes from the Help Center page "Shopify Home page". Everything in this
section is ASSUMED and UNVERIFIED: re-measure it on a store with orders before trusting a number.

- With no orders, Home stays exactly as live's new-store Home. The strip appears with the first order.
- Topbar strip, 56px tall, inset 16px: on the left the range and channel buttons ("Last 30 days · All channels",
  13px/16px `#303030`, 2px 4px padding, radius 6, `#f1f1f1` on hover, the separator `#616161`); centred, four metrics
  66px apart (Sessions, Total sales, Orders, Conversion rate) as a 13px `#616161` label over a 600-weight value with a
  24x12 sparkline (`#8a8a8a`, 1.5px); on the right "Live visitors" with an 8px `#3ad501` dot, a 3px 15%-opacity ring
  and a 2s pulse. The hovered metric's label darkens to `#303030`.
- The status pill and Help button give way to the strip (`.topbar.selling` hides them).
- Hero greets by the hour: "Good morning / afternoon / evening!" over "Let's keep growing your business", in the
  empty Home's own hero type.
- Under Sidekick, pill tasks 35px tall (radius 9999, white, 13px/500, a 21px `#f1f1f1` count), 8px apart, 17px below
  the Sidekick box; the cards below then start 73px down. Only "Fulfill orders" so far, counting unfulfilled orders.
- Sidebar: Orders carries the same count, a 20px pill, radius 6, `#3d3d3d` on `#e3e3e3`, 12px/600.
- Hovering a metric drops a 643x457 card, radius 20, centred under the four metrics and 16px below the strip (clamped
  16px inside the window), on a 200ms close delay so the pointer can travel into it. Inside: the period's value 24px/600
  at 24/26, "<metric> over time" 13px/600 at 24/64, a one-line description (our wording) 13px `#616161` at 24/84, and a
  28px pencil at right 25/top 26. The chart sits at top 124, bottom 357, 28px right inset, 18px extra axis padding;
  the legend 31px off the bottom.
- The card's chart is Analytics' own (`window.AnCharts`, analytics.js): the period solid, the period before it dashed,
  the same hover tooltip, guide line and load/morph springs. Lines are smooth monotone curves, which is what Polaris
  Viz draws (d3 monotone, no overshoot past a point) — the straight polylines we had before were ours, not live's.
- Date picker (live's choices, from the video): Today, Yesterday | Last N days/weeks/months with "Include today",
  Period to date | BFCM by year, Quarters | Custom range picked by two calendar clicks. Two months side by side,
  the range and Cancel / Apply along the bottom, Apply disabled until something changes. Today and Yesterday are read
  by the hour; everything else by the day.
- Channel menu: All channels, Online Store (a check on the chosen one).
- Numbers come from the store's own orders, with sessions modelled as Analytics models them (orders x 38 plus steady
  daily traffic) so the two screens agree.

## Shop presets (ours, not on live; user's request 2026-11-29)

The mod menu's "Shop preset" row: a picker of twenty-four made-up shops and a Set up button, with "and 25 orders" ticked by
default. Nothing here is copied from a real store — the names, products, prices, stock and pictures are invented, and
the pictures are SVG tiles (the shop's two colours and the product's initials) written straight into the page as data
URIs, so nothing is downloaded and the Files page has something to list.

- The picker is ours, not a native drop-down: a dark list in the card's own colours, grouped by what the shop sells,
  with the chosen one in green with a tick. It opens under the button, scrolls at 290px, walks with the arrow keys
  and Home/End, chooses with Enter, closes on Escape, on an outside click or when another button in the card is
  pressed. A native `<select>` on Windows draws a white system list that has nothing to do with the card, which is
  why it went.
- The twenty-four, by group:
  - Fashion: Casual clothing (Linen & Lark), Sneaker shop (Eighth Street Sneakers), Streetwear (Backlot Supply),
    Formalwear (Thread & Collar), Activewear (Sixth Mile Athletic), Vintage clothing (Second Season Vintage).
  - Jewellery & watches: Watch shop (Northbank Watch Co.), Jewellery shop (Quartz Row).
  - Food & drink: Coffee roaster (Cinder Roast Coffee), Bakery (Sunday Crumb Bakery), Tea shop (Kettle Hill Tea).
  - Home & garden: Plants & pots (Fern & Form), Candle shop (Low Tide Candles), Home & kitchen (Copper Kettle
    Kitchen), Furniture shop (Oak & Awl).
  - Beauty: Skincare shop (Still Water Skin), Haircare shop (Rain Street Haircare).
  - Sport & outdoors: Bike shop (Grit & Gravel Bikes), Outdoor gear (Ridge Line Outfitters).
  - Hobbies: Bookshop (Second Spine Books), Board game shop (Hex & Hearth Games), Art prints (Paper Harbour Prints),
    Stationery shop (Margin & Rule).
  - Pets: Pet shop (Paw & Paddock).
  Seven products each, priced from $9 to $1,450 so the Average order slider has something to work with, one or two of
  them on sale, and every product in a category one of the shop's collections is named after.
- Setting one up starts from a clean store (`Store.installShop`): products, collections, files and the About page are
  the shop's; orders, customers and drafts go, since their lines would point at products that no longer exist. The
  default menus and the two default pages stay, as live's dev store has them, and a "Home page" collection is kept
  with the first three products, which is what the dev store shows.
- Collections: one per category, plus a window like "New in" or "Best sellers" that holds the three newest.
- The store is renamed after the shop, through the mod menu's own rename, so the page reloads; the toast ("Watch shop
  set up · 7 products · 25 orders") waits in the saved state and appears once the page is back.
- With the box ticked, 25 orders are made the same way the +25 button makes them (the Average order and Already
  fulfilled sliders apply), so Home, Orders, Customers and Analytics all have something to show at once.
- A long store name now stays on the sidebar button's one 30px line and ends in an ellipsis. ASSUMED: live has only
  ever been seen as "My Store", which fits, so what it does with a longer one is not known.

### Photos

`tools/fetch-shop-images.cjs` fetches a photo for every preset product and writes `assets/shops/<shop>/<handle>.jpg`,
the `shop-photos.js` map the presets read, and `assets/shops/credits.json`. Run it with the clone served:
`python tools/serve.py`, then `node tools/fetch-shop-images.cjs` (or name shops: `… watches tea`).

- Photos come from Openverse (api.openverse.org), asking for the commercial-use, modification-allowed set, so
  everything is openly licensed. Where Openverse is rate limited or has nothing, the script falls back to Wikimedia
  Commons, and then to the shop's own keyword instead of the category's.
- One search per shop category, not per product: a shop's rings and its earrings get their own pictures without
  running the search count up. Searches are cached in `tools/.shop-photo-cache.json` (not committed); empty answers
  are not cached, so a later run tries again.
- `tools/crop-shop-images.py` downloads each one, centre-crops it square and saves it at 480x480, quality 80 —
  about 40 KB, enough for the 238px product page picture at 2x.
- `credits.json` keeps the title, creator, licence and page of every photo. The clone is local only and never
  published, but the provenance is recorded all the same.
- A product with no photo falls back to the drawn tile, so a part-finished fetch still leaves a working shop.

## Lists on a phone: Orders, Products, Customers (ours, 2026-11-29)

The desktop's eight columns squeezed into unreadable slivers at 375px (the user's screenshot). The same cells are
laid out as the app's order rows instead, in CSS alone, so there is one source of truth for the list:

- The number (15px/600) and the total (15px/600) on the first line, the customer under the number and Paid under
  the total, then the date (13px `#616161`) and the fulfilment state, then the item count.
- Rows are 12px/16px padded with a 1px `#ebebeb` rule between them, inside the usual 20px card. The row checkbox
  and the column heads go, since neither means anything once the row is stacked.
- ASSUMED: we have seen the app's Orders tab only empty, so the shape is our reading of the app's other lists.
  Every value in the row is live's own, from the same renderer the desktop uses.

Products and Customers follow the same pattern, also in CSS over the desktop renderer:

- Products: the 48px picture down the left over both lines, the name and the status badge on the first, "60 in
  stock" under them. Category, sales channels, type, vendor and the preview eye go. The desktop table is 980px
  wide and scrolls sideways; on a phone it is as wide as the screen.
- Customers: the name and the amount spent on the first line, the email and the order count under them. The
  location column goes, since the clone never has one.

## Phone frame: fullscreen, no zoom, white to the bottom (2026-11-29)

From the user's screenshots of the clone on a phone, next to the app's own:

- The page ran to 56px short of the bottom, which left a black band under the floating capsule. It runs the full
  height now, with the capsule over it and `96px + safe-area` of padding at the end of each page so the last card
  clears the controls. The body is white behind it all.
- `viewport-fit=cover`, `maximum-scale=1` and `user-scalable=no`, with `touch-action: manipulation` on `html`, so
  there is no pinch or double-tap zoom and taps register at once.
- `manifest.webmanifest` (standalone, white) and the apple-mobile-web-app metas, so Add to Home Screen opens it
  fullscreen with no Safari chrome. iOS also wants that before it will deliver web push (DESIGN.md "Phone push").
- The metas are not enough on their own, so `fullscreen.js` finishes the job:
  - iOS Safari has ignored `user-scalable=no` since iOS 10. Pinch zoom is stopped by swallowing `gesturestart`,
    `gesturechange` and `gestureend`, and double-tap zoom by swallowing the second tap inside 350ms. On a desktop
    browser, ctrl-wheel and the ctrl/cmd +, -, 0 shortcuts are stopped too.
  - A tab cannot put itself fullscreen without a gesture, so it is asked for on the first tap, on a phone, where
    the browser allows it (Android Chrome). iPhone Safari cannot do it at all.
  - On an iPhone, outside the Home Screen app, a one-line hint says to use Share then Add to Home Screen. It can
    be dismissed and is remembered in `localStorage` (`shopify-clone-a2hs`).
  - None of it runs on a desktop and the hint is iPhone-only, so the tests never see it.

## App icon (2026-11-29)

Two sets, because a Home Screen and a browser tab want opposite things.

- **Home Screen** — the bag on a white tile at 80% of it: `assets/icon-180.png` (apple-touch-icon),
  `icon-192.png` and `icon-512.png` (the manifest), `icon-256.png` (what OneSignal puts on a push). iOS
  composites nothing of its own, so the tile has to be opaque. It was 62% at first and read as a small logo
  adrift on a card; 80% is about the air live's own favicon leaves (user's call, 2026-11-29).
- **Browser tab** — transparent, so the bag sits on the tab's own colour instead of looking like a white
  sticker on a dark theme: `assets/favicon.svg` (the glyph itself, what a modern browser uses) with
  `favicon-32.png` and `favicon-64.png` behind it.

`tools/make-icons.cjs` renders all of them with Playwright from one command.

Downloaded from live with the user's OK (2026-11-29): the glyph
`shopify-glyph-color-2026-65613845c170.svg` from Shopify's CDN, used only to make those files.

## Phone menu (the Shopify iOS app, screenshot 2026-11-29)

The capsule's fourth tab. It used to slide the desktop sidebar in as a drawer; the app shows a black sheet over the
whole screen instead, and the clone follows it. Same scale as the Analytics screenshots, about 2.45 image pixels to
the point.

- A black (`#000`) sheet with a 134x5 grey grab bar at the top, then the same sections the sidebar has, built from
  the sidebar itself so the two cannot drift apart.
- Rows are 52px with a 24px icon, a 16px gap and 20px/500 white text; a chevron at the right where the section has
  sub-pages. Agentic has none in the app, so the sheet gives it none either.
- The page you are on sits in a `#1f1f1f` pill with a 20px radius, its chevron turned up and its sub-pages listed
  under it at 48px tall, indented to 48px, in `#e3e3e3` (the sub-page you are on in white).
- "Sales channels" is a 15px `#b5b5b5` label with a small chevron; "Apps" is left out, as the app leaves it out.
- At the bottom, floating 28px up: a 56px round gear, a "Quick sale" pill (19px with a contactless icon) and a 56px
  round close, 12px apart, all `#1c1c1c` with a `#2b2b2b` hairline.
- Tapping a row goes to that page and closes the sheet; a chevron only opens that section. Escape closes it.
- The gear opens the mod menu. A phone has no keyboard, so Alt+M and typing "mod" are both out of reach; this is
  the only way in on a phone, and it is how the push switch is reached there.
- The other three tabs are Home, Orders and Products, which they already were.

## Analytics on a phone (the Shopify iOS app, screenshots 2026-11-29)

The first real phone reference we have had. The user's screenshots are of the **app**, not the mobile web admin,
which we still have not seen; the clone follows the app at phone width. Scale: the home indicator is 134pt wide and
measures 332px in the screenshots, so about 2.45 image pixels to the point (a 375pt phone).

- Header: "Analytics" at 26px/700, letter-spacing -0.5, with a 26px grey circle holding a chevron after it; a plus
  and a "..." at the right, 28px apart. No "Refreshed today at ..." line and none of the desktop's buttons. The bar
  is white, sticks to the top and takes a 1px shadow once the page scrolls under it.
- That band has to be an opaque strip across the whole width, and it took two goes (the user's screenshots):
  the desktop's `.lp-head` is a fixed 28px, so the 32px title hung out of the white, and the desktop's negative
  margins made the bar wider than the screen, so cards showed through beside the title. On a phone the head sizes
  to its own content and the margins go. Its top padding carries `env(safe-area-inset-top)`, so from the Home
  Screen the white reaches the top of the screen and the title clears the clock.
- Pills, 8px under the title, scrolling sideways: "Today" with a calendar, the comparison date with the two-arrow
  compare icon (no chevron), and "$ ⇄ USD $". 36px tall, 12px padding, 14px text, `#ebebeb`, 10px apart. The date
  pill carries a 7px `#0b7cd4` dot while a filter is on. The app says "Today" whatever the store has sold, which is
  why the phone and the desktop differ here.
- Cards: one column, 16px in from each edge, 12px apart, 20px radius, a 1px `#ebebeb` hairline instead of the
  desktop's shadow. The page itself goes edge to edge.
- Type inside a card: title 17px/22 with its 2px dotted underline, KPI value 21px/26, the big chart figure 26px/32,
  axis labels and legend 13px, "No data for this date range" 15px `#4a4a4a`.
- KPI cards are 84px tall with 16px padding and a 120x28 sparkline at the right.
- Charts keep their desktop geometry but thin their date labels to five, or they collide at this width.
- Total sales breakdown: 44px rows, every other one on `#f7f7f7`, labels `#005bd3`, value 17px/600, change at the
  right. Conversion rate breakdown: four equal columns inside the card, labels clipped with an ellipsis as the app
  does ("Reached che...", "Complet...").
- Crossing 768px redraws the page, so the two headers never get stuck in the wrong one.

## Access gate

The hosted clone is private: a Cloudflare Worker (`worker.js`) keeps it behind a sign-in page the operator's issued
users get past with their **issued username and password**. It is the honest pattern from the DraftKings/Rainbet clones -- the
page says on its face that it is a *clone* and an *issued account*, there is no "Continue to Shopify" and no real
Google/Apple/Facebook sign-in, and the only thing checked is the operator's own code. It is **not** a Shopify login
and collects no one's real credentials; a pixel copy of Shopify's real sign-in with the real SSO providers was
declined for exactly that reason (2026-11-30).

How it works:
- The issued accounts live in a Worker **secret**, `RECLONE_USERS` -- one `username:password` per line (commas also
  allowed), never in the page or the repo, so the check is server-side and the secret never reaches the browser.
  There are 40 of them, generated 2026-11-30 (nature-word usernames, 24-char passwords), kept by the operator in a
  sheet; the plaintext list is never committed. Set the secret by piping the list in:
  `Get-Content reclone-users.secret.txt -Raw | npx wrangler secret put RECLONE_USERS`.
- A page request (Accept: text/html) without a valid cookie gets the sign-in page. `POST /api/login {username,
  password}` looks for a matching pair (username case-insensitive, password exact); a match sets `reclone_access` to
  the **SHA-256 of `username:password`** (HttpOnly, Secure, SameSite=Lax, 30 days) -- the cookie cannot be turned back
  into the password. `POST /api/logout` clears it.
- **Every** path except `/api/login` and `/api/logout` is behind the cookie check -- the app HTML, every script,
  style and image, and the push endpoints -- and nothing calls `env.ASSETS` before it passes. So there is no request
  a browser can craft (a direct asset URL like `/app.js`, a missing or odd `Accept` header, a `#deep-link`, JS
  disabled, a cached copy -- unauthed responses are `no-store`) that returns any of the clone without a valid cookie.
  `tools/verify-gate.cjs` fires each of those bypass shapes at the handler and asserts none yields the app.
- **`run_worker_first = true` in wrangler.toml is load-bearing.** Cloudflare's Workers-with-assets setup serves a
  matching static file (index.html, the scripts, images) straight from the edge *before* the Worker runs, unless this
  is set -- so without it the gate is skipped for exactly the files it protects, and the app loads with no sign-in
  (observed live 2026-11-30: `/api/login` was fail-closed but `/` still returned the app). With it, every request
  runs the Worker first and a file comes only from `env.ASSETS.fetch`, after the cookie check.
- The gate is **fail closed**: with no `RECLONE_USERS` set, nobody gets in -- the site shows the sign-in page and no
  account works, so there is no open state to slip through. Clear the secret and the site locks; recover by
  re-setting it in the dashboard (the clone is static, nothing is lost). Local dev through `serve.py` never runs the
  Worker, so it is ungated regardless, which is why the Playwright suite never sees the gate and `verify-gate.cjs`
  tests the handler directly instead (with fake pairs, never a real account).
- "Remember my username" is a convenience only (localStorage on the login page).

## Phone push (ours, not on live; user's request 2026-11-29)

Sellout mode (mod menu, the user's request 2026-11-29): a rush, not a metronome -- a real sellout comes in
bursts with lulls between them. 60 orders through a script the user laid out: 25 half a second apart (the
opening has to feel like the floor falling in), 10 a second apart, 10 more at half a second, 5 scattered
between 1 and 5 seconds, 3 at four seconds, then a last burst of 7. Each is a real order in the store and a
real push. The button turns into Stop and counts down; leaving the page stops it, since a run that outlived
its tab would go on filling the store from nowhere.

The Shopify app rings a seller's phone on every sale. The hosted clone does the same, through OneSignal.

- `onesignal.js` loads OneSignal's web SDK on the hosted copy only. On 127.0.0.1 it does nothing at all: the local
  clone has no Worker behind it and the tests must not call out to anyone, so `ChaChing.available()` is false and
  the mod menu greys the switch out.
- `OneSignalSDKWorker.js` sits at the site root because a web push service worker has to be served from the site's
  own origin; it only imports OneSignal's own worker.
- Nothing is pushed from the page: a page cannot notify another device, and the REST key must never sit in a public
  page. An order POSTs to `/api/cha-ching` on our own Cloudflare Worker (`worker.js`), which reads the key from its
  secret `ONESIGNAL_REST_KEY` and asks OneSignal to send to every subscription.
- A device can be subscribed without the switch: OneSignal's own slide prompt subscribes it, and did on the
  user's phone, which left every order silently not ringing because only the switch set the flag the sending
  path checks. A granted permission now turns the switch on by itself, unless it was deliberately turned off.
- The mod menu has "Push to my phone" with a Test button. Turning it on asks for notification permission there and
  then, so the admin is never interrupted by a prompt of its own; turning it off opts the device out.
- What lands, word for word as the Shopify app writes it (the user's screenshot of a real one, 2026-11-29):
  the title is just **Shopify**, and the order is one sentence under it --
  "HoH Fashion has a new order for 2 items totaling $70.49 from Online Store." The shop name is the mod menu's,
  so the page hands it to `ChaChing.forOrder(order, name)`; the Worker counts "item" vs "items" and builds the
  sentence, since nothing about the wording should sit in a public page. Tapping it opens the Orders page.
- Its small icon is OneSignal's "Default icon URL" for the app, not something we send: point it at
  `/assets/icon-256.png` or a push shows whatever OneSignal falls back to.
- iPhone: web push only works once the site is added to the Home Screen (iOS 16.4+). Android Chrome works as is.
- App: "shopify" (f81cf6bf-7cde-4baa-94f1-113bcc25a737; a fresh app on 2026-11-29 -- the first one belonged to another project), site https://shopifyclone.reclone.workers.dev.
- Four things had to be right before a single notification landed, and each one failed silently (2026-11-29):
  1. The key goes in Cloudflare's *runtime* secrets. The Build section has its own "Variables and secrets" that
     only exist while the site builds, and a key there leaves `env.ONESIGNAL_REST_KEY` undefined.
  2. The key is the long `os_v2_app_...` token OneSignal shows once when it is made, not the short key id its
     table lists afterwards.
  3. OneSignal's Site URL must be this site. It restricts by origin, and when it does not match, the SDK throws
     "Can only be used on <other site>" into the console and stops -- so the switch does nothing at all, with no
     device ever appearing under Audience. Worth reading the console before believing anything else.
  4. The permission ask has to happen inside the tap (see onesignal.js).
  After that: iOS remembers a refused prompt, so a retry needs the Home Screen icon deleted *and* the site's row
  cleared from Settings > Safari > Advanced > Website Data.
- Two traps cost an afternoon on 2026-11-29. (1) Cloudflare has *two* places for a key: the Build section's
  "Variables and secrets" (only alive while the site builds) and "Runtime variables and secrets" (what `env` sees).
  The key has to be in the runtime one, or `env.ONESIGNAL_REST_KEY` is undefined — `worker.js` now reports
  `Object.keys(env)` in that case so it says so plainly. (2) OneSignal's Keys & IDs table lists a short key *id*
  (`ejc3jj…`); the key itself is the long `os_v2_app_…` token shown once, when the key is made. Working as of
  2026-11-29: POST /api/cha-ching returns `{"ok":true,"sent":{"id":…}}`.

**The switch is not the subscription (2026-11-29).** `Notification.permission` can be `granted` on a phone while
OneSignal holds no device for it -- the record goes when the Home Screen icon or the site's website data goes. The
api then answers `200 {"sent":{"id":"","errors":["All included players are not subscribed"]}}` and the clone used to
report "Push sent". Two fixes: `ChaChing.ring` now reads `sent.errors` and fails on it, and the mod card has a line
under the switch (`#modPushId`) showing what `ChaChing.status()` reads from the SDK -- the first 8 characters of the
real subscription id, or `blocked in Settings` / `not allowed yet` / `allowed but not subscribed`. Read that line on
the phone before touching any dashboard.

**Sellout mode's lull (2026-11-29).** The phases are 25 at 0.5s, 10 at 1s, 10 at 0.5s, 5 scattered over
0.8-2.2s, 3 at 2.5s, 7 at 0.5s. The scattered and lull phases first ran at 1-5s and 4s, which left half a minute of
near-silence in the middle of the rush -- the user read it as a break, not as a lull. Keep the quiet under ~3s.

**Sellout mode is flat (2026-11-29).** 50 orders, `SELLOUT_GAP` 750ms, start to finish. The bursts-and-lulls script
it started as is gone: the user wants the phone not to stop, so there is one gap throughout.

**A locked phone used to stop the run (2026-11-29, fixed).** The user saw Sellout mode stop after three orders with
the phone locked: the run was a `setTimeout` chain in the page, and iOS suspends a backgrounded tab's timers. The
ringing is now the Worker's job -- `POST /api/sellout { shop, orders: [{items, total}], gap, delay }`, which holds
the request open and paces the run itself, grace period included. The page builds the whole run up front, sends the
lines, and separately paces the same orders into the store so the screen fills while anyone is watching; that half
can freeze without costing a notification, and it rings nothing of its own (`liveOrder(order, false)`). Two limits
to know: the Worker is capped at 60 orders a run, and a run longer than Cloudflare will hold a request open for
would be cut short -- 50 at 750ms is about 38 seconds and does land.

**Sellout mode opens on a delay (2026-11-29).** Four seconds (`OPENS_IN`) before the first order, because iOS shows
no banner while the clone is in the foreground and pressing the button then locking the phone takes a moment. The
card reads "lock your phone..." for those four seconds, then counts down.

**Reading "allowed but not subscribed" (2026-11-30).** The phone reported the permission granted and no
subscription. `status()` now returns `worker` (is a service worker registered), `token` (did the browser itself make
a push subscription) and `id` (did OneSignal record it), and the card prints which one is missing. No token means
the browser never subscribed -- the service worker, or iOS outside a Home Screen app. A token with no id means
OneSignal refused the record, which is its own setup, not the clone's.

**A Safari tab cannot subscribe (2026-11-29).** iOS only allows web push to a web app launched from the Home
Screen icon. In a tab the switch looks willing, the permission can even be granted, and no subscription is ever
produced. `ChaChing.status()` now returns `why: 'open it from the Home Screen icon'` for an iPhone that is not in
standalone display mode, and the mod card prints it.

**The switch was unsubscribing the phone (2026-11-29).** The device kept dropping off OneSignal between runs. The
SDK takes a moment to answer `status()`, so the switch rendered OFF on a phone that was subscribed; a tap then read
as turning it off, and `unsubscribe()` took the device away. Two guards: `pushKnown` disables the switch and says
"Checking this phone..." until the answer is in, and an off-tap only unsubscribes when `pushLive` was really true.

**What gates a ring (2026-11-29).** Not the stored switch. The mod menu kept a `push` flag and only rang when it was
set, so a device subscribed through OneSignal's own prompt -- or one whose flag had been switched off once -- took
orders silently while the Test button, which skips the flag, rang fine. `liveOrder` now rings on `pushLive`, read
from `ChaChing.status()`, and `pushOff` is the only thing the switch decides.

## Payouts (ours; the dev store has never taken a payment, 2026-11-29)

payouts.js. Finance and Payouts keep live's measured empty states until the store sells; from the first order they
fill in from the store's own orders. Shopify Payments as the Help Center describes it, so every number is ASSUMED:

- A card fee of 2.9% + 30c comes off each order (the US online rate); a payout is its sales less those fees.
- Orders are paid out two business days after the sale, on a daily schedule. Sales whose payout date is the same
  day (a weekend's, for instance) are paid together, so there is one row per payout date, newest first.
- Status follows the calendar: before today is Paid, today or tomorrow is In transit, later is Scheduled.
- Payouts: four cards (on the way to your bank, next payout with its date, paid out in the last 30 days, fees in
  the last 30 days) over a table of payout date, status, orders, charges, refunds, fees and total.
- Finance: the payout balance (everything not yet paid) with the next payout under it, a Shopify Balance card with
  the bank account, the five most recent payouts and what has been paid out in the last 30 days.
- The bank account is "•••• 4321", made up like the rest of the store. Refunds are always 0: nothing in the clone
  refunds an order yet.

## Live View (ours; the dev store has never had a visitor, 2026-11-29)

live-view.js. The empty screen was measured on live; everything with traffic in it is ASSUMED, from Shopify's help
pages on what each card counts and from screen recordings.

- The globe is a canvas, not an image: land from `assets/world-land.js` (Natural Earth 1:110m by way of world-atlas,
  public domain, decoded from TopoJSON and rounded to a tenth of a degree, 96 rings), drawn in an orthographic
  projection. It turns at about 0.08 degrees a frame, and can be dragged; only the near side of each ring is drawn.
- Visitors: the mod menu's count (mod-menu.js) is handed out over 47 cities by weight, a made-up store's spread with
  London, New York, Los Angeles and Sydney taking the most. Each city with traffic gets a breathing dot.
- Orders: every new order bursts a green ring out of the city it is dated to and drops a card into the feed at the
  top left of the globe ("$65.00 · Birthday Cake, 8in · Auckland, New Zealand"). The city is picked from the order
  number, so the same order always lands in the same place.
- Cards: Visitors right now, Total sales, Sessions and Orders for today; Customer behavior (active carts, checking
  out, purchased, with a bar for each); Sessions by location (the top five countries with bars); New vs returning.
  With no traffic and no orders they fall back to live's "No data for this date range".
- The loop stops when the page is hidden, so nothing paints in the background.

## Product media (ours; live opens a picker onto the store's own files, 2026-11-29)

The Media box on the product page works now, so a preset's picture can be swapped for one of your own.

- The dashed plus, or the picture itself, opens this computer's file picker (images only, 2 MB, the Files page's own
  cap). The file goes in as a data URI in a hidden `image` field, which the save bar then saves like any other
  field, so it survives a reload and shows in the product list, order lines and Home.
- Hovering the picture shows a small x at its top right that takes it off again; the box goes back to the dashed
  plus. Both count as unsaved changes.
- ASSUMED: live opens its own media picker onto the store's files with a toolbar over the selected image. We have
  not read that screen, so this is our own shape, in live's measured box (238.7px image, 116.3px dashed square).
- The Files page (Content > Files) already took uploads; this is the same 2 MB cap and the same data URI.

## Seller reference index (started 2026-11-28; timestamps still to do)

Found with Agent Reach (YouTube, Reddit, web search). Nothing downloaded. Transcripts and timestamps are NOT
collected yet: YouTube rate-limited subtitle requests (retry with `agent-reach youtube subtitle <url> --lang en`).
"Shows" is from each video's title and description, not verified on screen yet.

| Source | Creator | Likely shows | What the clone lacks that it may show |
|---|---|---|---|
| https://www.youtube.com/watch?v=kUyx5U8ObDQ | Andrew Yu ($0 to $10k/day, "i show everything", 49 min) | Home, Analytics, Orders on a busy store | real sales charts, long order lists |
| https://www.youtube.com/watch?v=13_pDUTLXhc | Austin Rabin ($280K in 30 days, "with proof", 17 min) | Analytics overview with big numbers | KPI cards and charts with real data |
| https://www.youtube.com/watch?v=uRHm5WpPJyU | Austin Rabin ($278K in 30 days, 22 min) | Analytics, store | same |
| https://www.youtube.com/watch?v=Tt1UzjlEunc | Ac Hampton (speedrun $0 to first sale, 17 min) | first order arriving, order page | order detail, notifications |
| https://www.youtube.com/watch?v=QZprLE3XBQw | Ac Hampton ($10K/mo store, 22 min) | Home/Analytics with sales | |
| https://www.youtube.com/watch?v=6t8ZtyLmxEE | Ashutosh Kumar (Shopify First SALE, 13 min) | first order in Orders | order list with one real order |
| https://www.youtube.com/watch?v=k7L8rEBR1xI | Oladips Amedino ($0 to $14K, real dashboard, 1 min) | Analytics dashboard | |
| https://www.youtube.com/watch?v=1mNxgfRoMuo | Brendan Gillen (Shopify Analytics 2025, 15 min) | Analytics, Reports | report pages with data |
| https://www.youtube.com/watch?v=UbBP5pNijLY | Rabbit Focus (40-min admin walkthrough) | every admin section | screen-by-screen check |
| https://www.youtube.com/watch?v=xDMZeuKMQD8 | Jason Gandy (dashboard overview) | admin tour | |
| https://www.reddit.com/r/dropshipping/comments/1qd3eaz/700_sales_day_on_my_brand_new_shopify_store/ | u/pricillia_ofc | $700 sales day screenshot | Home/Analytics with a sales day |
| https://www.reddit.com/r/dropshipping/comments/1txibf4/full_breakdown_of_my_first_huge_milestone_in_a/ | u/Flashy_Bet_8026 | store + ads breakdown | |
| https://www.reddit.com/r/shopify/comments/194d3ut/first_order/ | u/tytyj91 | first order screenshot | |
| https://www.reddit.com/r/shopify/comments/1ndjd5h/first_sales_thanks_to_youtube_shoutout_what_would/ | u/Mattatbat96 | first sales | |
| https://pageflows.com/screens/acc3d12a-33e5-47dc-905a-aab79b0e4474/ | Page Flows | Analytics dashboard screenshot | |
| https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/overview-dashboard/using-the-overview-dashboard | Shopify Help Center | Analytics overview dashboard docs | |

Skip: "Fake Shopify Dashboard" template videos (e.g. https://www.youtube.com/watch?v=UW31PB-bHzI) are fabricated results.
Background: Shopify Winter '26 Edition adds "Sidekick Pulse" tasks on Home (https://www.shopify.com/news/winter-26-edition-merchant).
