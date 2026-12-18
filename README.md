# ORBITSCRAP

Live site: https://nitishgupta1107.github.io/orbitscrap-store/

A five-screen shopping flow for an online store that sells salvaged space junk: product listing, bag, coupons, checkout and payment, and an order-placed screen. Everything is mocked: there is no backend and no real payment gateway.

## Stack

- React 19 with Vite 6 (plain JavaScript, no router or state library)
- Vitest for the unit tests of the pricing, coupon and payment rules
- Plain CSS with custom properties, no UI framework
- Product, coupon and bank data live in JSON files under `src/data`

## Run it

Requires Node 18 or newer.

```
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # production build into dist/
npm run preview    # serve the production build
```

Vite's bundler is pinned to Rollup's WebAssembly build (`rollup` is aliased to `@rollup/wasm-node` in `package.json`), so the project installs and runs on machines that block unsigned native binaries. Builds are marginally slower as a result.

## Try the flow

- Pick any product, choose a variant, open the bag from the header.
- Coupons: `SAVE15` (15% off up to 300, minimum order 999), `WELCOME200` (flat 200, minimum 1,499), `SPACEJUNK500` (flat 500, minimum 4,000). `NOVEMBER25` is expired and shows under Unavailable.
- Card: the saved demo card (Visa ending 4242) needs only a 3-digit CVV. Choose "Use a different card" to type one: any number starting with 4 (Visa), 51 to 55 or 2221 to 2720 (Mastercard), or 60, 65, 81, 82, 508 (RuPay), 16 digits, a future expiry and any 3-digit CVV. Example: `4111 1111 1111 1111`.
- UPI: any `name@bank` ID. The ID `fail@upi` simulates a failed payment so the retry path can be seen.
- Cash on delivery is available only when the amount payable is under 5,000.
- Delivery slot: pick one of three days and a time window; the choice appears on the receipt.
- The payment methods can be switched with the arrow keys, and the last method you used is remembered.
- Card images swipe on touch screens, change on hover on desktop, and have dots for keyboard and mouse. The heart saves a product; the Wishlist chip filters to saved products.

## Rules the app follows

- Money is shown in Indian grouping (1,299 and 12,49,900) through one formatter in `src/lib/money.js`.
- Delivery is free when the item total (selling prices, before any coupon) is above 999, otherwise 49. Applying a coupon never makes a delivery fee appear.
- A coupon's minimum order is checked against the item total after product discounts. Percentage coupons respect their cap. Only one coupon applies at a time.
- If the bag changes so the applied coupon no longer qualifies, the bag says so and the discount is dropped from every screen until the coupon is removed or the bag qualifies again.
- Every amount on every screen comes from one function, `computeTotals` in `src/lib/pricing.js`, so the bag, coupons, checkout and success screens cannot disagree.
- The bag, applied coupon, wishlist, saved addresses and the last order persist in the browser's local storage. Card details are never stored: they exist only in the checkout form's state.
- A single line item is capped at 10 units.

## Project structure

```
src/
  data/         products.json, coupons.json, banks.json
  lib/          money, pricing (totals and coupon rules), payment validation, storage, tests
  store/        one context + reducer holding the bag, coupon, wishlist, addresses, order
  components/   Header, Footer, Toast, ProductArt, ProductCard, VariantDialog,
                PriceBreakdown, AddressSection
  pages/        Listing, Bag, Coupons, Checkout, Success
  router.js     tiny hash router (#/, #/bag, #/coupons, #/checkout, #/success)
  styles.css    design tokens and all styles
```

## Accessibility

Form fields have labels and error messages tied to them, focus is always visible, the variant picker is a native modal dialog (focus is trapped, Escape closes it, focus returns to the button), the bag count is announced as it changes, and motion is switched off for people who prefer reduced motion. Buttons, chips, steppers and form fields are at least 44 pixels tall (the image dots are 28). Text and control colours were checked by calculation against WCAG AA contrast, and focused elements are scrolled clear of the sticky header and bars. An automated audit (axe-core) found no violations on 18 screen states (every screen, at phone and desktop width). It is not a substitute for testing with a real screen reader, which was not done.

## Screenshots

All five screens at desktop (1440 px) and phone (390 px) widths are in the `screenshots` folder.

## Notes

- The site is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`: it runs the tests, builds, and publishes `dist`.
- Product pictures are the product drawn as SVG over a real NASA photograph (Earth, Jupiter, Saturn, the Pillars of Creation, the Carina Nebula). NASA images are public domain. The five photos are bundled in the app (about 290 KB in total), so nothing is fetched from another site.
- Checkout, bag and coupon screens redirect sensibly: an empty bag cannot reach checkout, and a finished order cannot be paid twice by pressing Back.
