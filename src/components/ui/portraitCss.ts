/* Styles for PortraitCard. Kept out of the 'use client' module so server components can inline them. */
export const PORTRAIT_CSS = `
.pc { position: relative; display: block; margin: 0; padding: 0 var(--space-xs) var(--space-xs) 0; --pc-ink: var(--burgundy-night); }
.pc::before { content: ""; position: absolute; left: var(--space-xs); top: var(--space-xs); right: 0; bottom: 0; border: 1px solid color-mix(in srgb, var(--burgundy) 38%, transparent); pointer-events: none; }
.pc--dark::before { border-color: color-mix(in srgb, var(--rose-pale) 34%, transparent); }
.pc-photo { position: relative; aspect-ratio: 4 / 5; overflow: hidden; isolation: isolate; background: var(--pc-ink);
  clip-path: polygon(0 0, calc(100% - var(--space-lg)) 0, 100% var(--space-lg), 100% 100%, 0 100%); }
.pc-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; display: block; will-change: transform; }
.pc-cover { position: absolute; inset: 0; z-index: 3; background: var(--pc-ink); transform-origin: 50% 0; pointer-events: none; display: none; }
.pc-shade { position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--pc-ink) 34%, transparent) 0%, transparent 22%),
    linear-gradient(0deg, color-mix(in srgb, var(--pc-ink) 94%, transparent) 0%, color-mix(in srgb, var(--pc-ink) 72%, transparent) 20%, transparent 52%); }
.pc-tint { position: absolute; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: soft-light; opacity: .55;
  background: linear-gradient(160deg, color-mix(in srgb, var(--burgundy-bright) 55%, transparent) 0%, transparent 55%); }
.pc-sheen { position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0; transform: translate3d(-120%, 0, 0);
  background: linear-gradient(104deg, transparent 38%, color-mix(in srgb, var(--rose-pale) 26%, transparent) 50%, transparent 62%); }
.pc-kick { position: absolute; z-index: 4; left: var(--space-sm); top: var(--space-sm); display: inline-flex; align-items: center; gap: var(--space-xs);
  font-family: var(--font-archivo), sans-serif; font-size: var(--fs-label); line-height: var(--lh-label); letter-spacing: var(--tr-label); text-transform: uppercase; font-weight: 600; color: var(--rose-pale); }
.pc-kick::before { content: ""; width: var(--space-md); height: 1px; background: var(--rose); }
.pc-cap { position: absolute; z-index: 4; left: 0; right: 0; bottom: 0; padding: var(--space-md) var(--space-md) var(--space-md); display: grid; gap: var(--space-xs); }
.pc-name-m { display: block; overflow: hidden; }
.pc-name { display: block; margin: 0; font-family: var(--font-archivo); font-variation-settings: "wdth" 125; font-weight: 650; font-size: var(--fs-h2); line-height: var(--lh-h2); letter-spacing: var(--tr-h2); color: var(--surface); text-wrap: balance; }
.pc-rule { display: block; width: 100%; height: 1px; background: color-mix(in srgb, var(--rose-pale) 55%, transparent); transform-origin: 0 50%; }
.pc-role { display: flex; justify-content: space-between; gap: var(--space-sm); font-size: 0.875rem; letter-spacing: 0.02em; color: var(--rose-pale); margin: 0; }
.pc-role b { font-weight: 650; letter-spacing: 0.16em; text-transform: uppercase; font-size: var(--fs-label); color: var(--surface); }
.pc--sm .pc-name { font-size: var(--fs-h3); line-height: var(--lh-h3); letter-spacing: var(--tr-h3); }
.pc--sm .pc-cap { padding: var(--space-sm) var(--space-sm) var(--space-sm); }
.pc--nocap .pc-cap { display: none; }
.pc--nocap .pc-shade { background: linear-gradient(180deg, color-mix(in srgb, var(--pc-ink) 34%, transparent) 0%, transparent 22%), linear-gradient(0deg, color-mix(in srgb, var(--pc-ink) 55%, transparent) 0%, transparent 34%); }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .pc:hover .pc-sheen { opacity: 1; transform: translate3d(120%, 0, 0); transition: transform 1100ms cubic-bezier(.16,1,.3,1); }
  .pc .pc-sheen { transition: opacity 0ms 1100ms, transform 0ms 1100ms; }
}
@media (prefers-reduced-motion: no-preference) { .pc-cover { display: block; } }
`;
