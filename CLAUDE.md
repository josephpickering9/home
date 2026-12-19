# Home Assistant wall dashboard

The only target is an **iPad 3 on iOS 9.3.5 (Safari 9)**, left on all day. A
change that works in a modern browser can still leave that iPad blank.

## JavaScript
- Shipped JS must be ES5. `npm run build` enforces this; never skip or loosen
  `scripts/check-es5.mjs`.
- Keep the legacy target at `ios >= 7`. Targeting iOS 9 leaves ES2015 method
  shorthand in the output, which is not ES5.
- Vue 2.7 only. Vue 3 needs `Proxy`. The same rules out any library using it.
- Add new reactive keys with `Vue.set`, or declare them up front.
- The ES5 check covers syntax, not APIs. Don't use APIs Safari 9 lacks: `fetch`,
  `Intl`, `IntersectionObserver`, `ResizeObserver`, `Element.append`,
  `NodeList.forEach`. Use `XMLHttpRequest` and format dates by hand.
- Check that any new dependency survives the legacy build and runs on Safari 9.
- The inline script in `index.html` is not transpiled: write it in ES5.

## CSS and layout
- No Grid, flex `gap`, `position: sticky`, `inset`, `min()`/`max()`/`clamp()`,
  `aspect-ratio`, `:focus-visible`, or CSS variables (kept out for safety).
- `<button>` can't be a flex container; use `<div role="button">`.
- Safari 9 ignores `box-sizing` on `flex-basis`; size with `width`.
- Fonts must have a WOFF or TTF source (no WOFF2).

## Performance (weak GPU, 1GB RAM)
- No heavy shadows, blur, filters or continuous animation.
- Store only the entities named in `src/dashboard.config.ts`.

## Interaction
- Use `v-tap`, not `@click`: standalone iOS 9 delays clicks.
- Touch targets at least 56px.

## Working here
- Cards are configured in `src/dashboard.config.ts`; adding an entity should not
  require touching a component.
- `.env` holds the HA token and is compiled into the bundle. Never commit `.env`
  or `dist/`.
- `npm run build` without `VITE_HA_TOKEN` drops the whole HA client as dead
  code, so set a dummy value when verifying a build without a real one.
