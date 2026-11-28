# DESIGN.md: Shopify admin clone

The record of everything measured from the live Shopify admin, Polaris and videos. Each value says where it came
from. Guesses are marked `ASSUMED:`; things that couldn't be read are `UNVERIFIED`.

## Status

| Screen | State |
|---|---|
| Shell (sidebar, top bar) | Draft from ChatGPT, not measured |
| Home (onboarding cards, Sidekick box) | Draft from ChatGPT, not measured |
| Products list | Draft from ChatGPT, not measured |
| Global search (Ctrl K) | Draft from ChatGPT, not measured |
| Orders, Customers, Discounts, Content, Markets, Finance, Analytics, Online Store, Settings | Not built |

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

1920, 1440, 1100, 1000, 800, 600, 390. Live's breakpoints: UNVERIFIED.

## Sample store

- Name "My Store". One product: Nimbus Arc Lamp, Demo Goods, Active, 25 in stock, $89.00 (from the draft).
