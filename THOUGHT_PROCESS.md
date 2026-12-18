# Thought process

## Design direction

The brief asked for something that does not look like a template. I picked a store with a clear point of view: ORBITSCRAP sells salvaged space junk, so the whole interface is a calm deep-space night with a lime accent. Dark glass cards, soft glows, a big gradient headline and a floating planet give it character, while the layout underneath stays plain and predictable so shoppers never have to learn it.

Type pairs Space Grotesk for text with JetBrains Mono for prices, labels and codes, which makes numbers easy to scan and line up. Lime is reserved for the things you can act on (buttons, the selected chip, the bag), pink and orange for offers and discounts, green for savings.

Because the shop sells odd objects, I made the product pictures myself: small posters drawn in SVG from each product's data (a planet, a ring, stars, the object). They keep the catalogue consistent, load instantly and cannot break.

## Key decisions

- **One source of truth for money.** `computeTotals` produces every figure on every screen. The bag, coupon list, checkout and receipt only display what it returns, so totals cannot drift apart. It and the coupon rules are covered by unit tests, including the delivery fee at 998 and free delivery at 1,497.
- **Delivery is judged before the coupon.** A coupon should never be the reason a delivery fee appears, so the 999 threshold looks at the item total before discounts from coupons.
- **A coupon can stop qualifying.** If a shopper lowers a quantity below a coupon's minimum, the bag says so and the discount disappears everywhere instead of silently staying.
- **Checkout is built around trust.** The amount is always visible (side panel on desktop, a bar pinned to the bottom on phones), Pay stays disabled until the chosen method is valid and says why, a processing screen blocks double taps, and a failed UPI payment explains that nothing was charged and offers a retry.
- **Native elements first.** The variant picker is a native `dialog`, option choices are real radio buttons, selects are real selects. That gave focus handling and keyboard support without extra code.
- **Optional extras were added after the must-haves.** Search, wishlist, undo, saved demo card, delivery slots, image swipe and hover, keyboard navigation of payment methods and receipt sharing were all built only after every required behaviour worked and was tested.
- **No dependencies beyond React.** A tiny hash router and a reducer in one context were enough for five screens, and keep the code easy to explain line by line.
- **Persisted state is sanitised on load.** Anything in storage that no longer matches the catalogue is dropped, so an old cart cannot crash the app. Card details are never persisted.

## Trade-offs

- Cards are validated by brand and length but not by the Luhn check, so typed test numbers are accepted. A real integration would add it.
- Product art is generated rather than photographic. It is consistent and fast, but a real store would want photography.
- There are unit tests for the rules but no browser tests in the repository. I checked the full flow in a real browser while building, at phone and desktop sizes, but did not keep those scripts.
- The bag stores variant names as text, which is fine for a mock catalogue; a real one would use variant ids.

## With more time

- Keep the end-to-end flow as automated browser tests.
- Real product photography (the swipe and hover gallery on each card is ready for it).
- Real saved cards and a per-shopper account, instead of one demo card and browser storage.
- A screen-reader pass, and the contrast check run automatically in CI.
- Per-variant stock and pricing, and a proper order history page.
