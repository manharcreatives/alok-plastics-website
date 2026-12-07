/**
 * S8 · PanIndiaMap — §13
 * bg: --surface-alt, with the map itself in a burgundy-night frame
 *
 * A full world map (Natural Earth shaded relief, colour-graded to the brand burgundy ramp, see
 * scripts/make-world-map.py and docs/credits.md). Land and relief only: no borders, no names.
 * Chandigarh is the pulsing resin-amber origin; the arcs inside India cool from amber into rose and
 * stand for the Pan Bharat delivery network, today; the pale arcs leaving India carry the *ambition*
 * and are illustrative only. Legend rows (hover / focus / click) highlight the matching layer.
 *
 * Below the map: "beyond the catalogue": custom parts made to a sample, drawing or photo.
 *
 * HONESTY (§19): no export or country claims, no country / city names, no flags, no capacity
 * figures. The outward arcs end in continental interiors, never at a port. The caption ("we can arrange
 * delivery to these regions") is client-directed copy: confirm it with the client. See ADR-012.
 *
 * Motion (once, on scroll-in): the map settles in, the origin lights, domestic arcs draw, then the
 * outward arcs sweep across the world; afterwards a light travels each arc on a loop while the
 * section is on screen. transform / opacity / stroke-dashoffset only.
 * Reduced motion: the finished map, no pulse, no travelling light.
 */

'use client';

import Highlight from '@/components/ui/Highlight';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, DURATIONS, EASINGS } from '@/lib/motion';
import { useMaskRise } from '@/hooks/useMotion';
import { site } from '@/content/site';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { MAP_W, MAP_H, ORIGIN, domestic, world, GRATICULE, EQUATOR, LON_TICKS, LAT_TICKS } from './worldMapData';

gsap.registerPlugin(ScrollTrigger);

const MAP_SRC = '/images/backgrounds/world-map-burgundy.webp';

type Layer = 'origin' | 'domestic' | 'world';
const LEGEND: { layer: Layer; text: string }[] = [
  { layer: 'origin', text: `Dispatched from ${site.contact.city}` },
  { layer: 'domestic', text: 'Pan Bharat delivery network, today' },
  { layer: 'world', text: 'Our ambition: a globally recognised Indian manufacturing brand' },
];

const CSS = `
.pim { position: relative; background: var(--surface-alt); padding: calc(var(--section-y) + 16px) var(--grid-page-padding) calc(var(--section-y) + 24px); overflow: hidden; }
.pim-inner { max-width: calc(var(--grid-max) + 2 * var(--grid-page-padding)); margin: 0 auto; }
.pim-head { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-md); align-items: end; }
.pim-label { display: flex; align-items: center; gap: 10px; font-size: var(--fs-label); text-transform: uppercase; letter-spacing: var(--tr-label); color: var(--muted); font-weight: 600; font-family: var(--font-archivo), sans-serif; margin-bottom: var(--space-sm); line-height: var(--lh-label); }
.pim-h2 { font-family: var(--font-archivo); font-variation-settings: "wdth" 125; font-size: var(--fs-h2); font-weight: 650; line-height: var(--lh-h2); letter-spacing: var(--tr-h2); color: var(--ink); max-width: 20ch; text-wrap: balance; margin-bottom: var(--space-md); }
.pim-lead { font-size: 1.0625rem; line-height: 1.65; color: var(--body); max-width: 52ch; }
.pim-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-sm); }
.pim-legend li { display: block; }
.pim-legend button { display: flex; align-items: center; gap: var(--space-sm); width: 100%; min-height: 44px; margin: 0; padding: 0; background: none; border: 0; border-radius: var(--radius-card); font: inherit; font-size: 0.9375rem; color: var(--ink); font-weight: 500; line-height: 1.35; text-align: left; cursor: pointer; }
.pim-legend button:hover, .pim-legend button[aria-pressed="true"] { color: var(--burgundy); }
.pim-legend button[aria-pressed="true"] span { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
.pim-legend button:focus-visible { outline: 2px solid var(--burgundy); outline-offset: 4px; }
.pim-legend svg { flex: none; }
.pim-sw { flex: none; display: inline-flex; align-items: center; justify-content: center; width: var(--space-lg); height: var(--space-md); background: var(--burgundy-night); clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%); }

.pim-frame { position: relative; margin-top: var(--space-xl); background: var(--burgundy-night); color: var(--rose-pale);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose-pale) 16%, transparent), 0 40px 80px -48px color-mix(in srgb, var(--burgundy-night) 70%, transparent);
  clip-path: polygon(0 0, calc(100% - var(--space-lg)) 0, 100% var(--space-lg), 100% 100%, 0 100%); }
.pim-stage { position: relative; aspect-ratio: ${MAP_W} / ${MAP_H}; overflow: hidden; }
.pim-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.pim-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
.pim-sheen { position: absolute; inset: 0; pointer-events: none; opacity: 0; transform: translate3d(-100%, 0, 0);
  background: linear-gradient(100deg, transparent 40%, color-mix(in srgb, var(--rose-pale) 9%, transparent) 50%, transparent 60%); }
.pim-reg { position: absolute; z-index: 2; width: 9px; height: 9px; border: solid color-mix(in srgb, var(--rose) 70%, transparent); pointer-events: none; }
.pim-reg.tl { top: 8px; left: 8px; border-width: 1px 0 0 1px; }
.pim-reg.bl { bottom: 8px; left: 8px; border-width: 0 0 1px 1px; } .pim-reg.br { bottom: 8px; right: 8px; border-width: 0 1px 1px 0; }
.pim-foot { margin-top: var(--space-md); }
.pim-note { font-size: 0.75rem; line-height: 1.5; color: var(--muted); max-width: 46ch; }
.pim-lbl { font-family: var(--font-archivo), sans-serif; fill: var(--rose-pale); }
.pim-tick { font-family: var(--font-archivo), sans-serif; font-size: 10px; letter-spacing: 0.08em; fill: var(--rose-pale); opacity: .5; }
.pim-ring { transform-box: fill-box; transform-origin: center; opacity: 0; }
.pim-hit { fill: none; stroke: transparent; stroke-width: 14; pointer-events: stroke; }
.pim-dot { transform-box: fill-box; transform-origin: center; }
.pim-comet { opacity: 0; fill: none; stroke-linecap: round; stroke-dasharray: 0.05 1; stroke-dashoffset: 0.05; }
/* layer highlight: the matching group comes forward, the rest recede (state set from the legend or an arc) */
.pim[data-hl="domestic"] .pim-g-world, .pim[data-hl="world"] .pim-g-domestic { opacity: 0.16; }
.pim[data-hl="origin"] .pim-g-domestic, .pim[data-hl="origin"] .pim-g-world { opacity: 0.3; }
.pim[data-hl="domestic"] .pim-arc-d, .pim[data-hl="world"] .pim-arc-w { stroke-opacity: 1; stroke-width: 2; }
.pim[data-hl="origin"] .pim-dot { transform: scale(1.5); }
@media (max-width: 719px) { .pim-lbl, .pim-tick, .pim-leader { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  .pim-g { transition: opacity 240ms cubic-bezier(.16,1,.3,1); }
  .pim-arc-d, .pim-arc-w { transition: stroke-width 240ms cubic-bezier(.16,1,.3,1), stroke-opacity 240ms cubic-bezier(.16,1,.3,1); }
  .pim-dot { transition: transform 240ms cubic-bezier(.16,1,.3,1); }
  .pim.live .pim-ring { animation: pim-pulse 3s cubic-bezier(.16,1,.3,1) infinite; }
  .pim.live .pim-ring.b { animation-delay: 1.5s; }
  .pim.live.done .pim-comet { opacity: 1; animation: pim-comet 5.2s cubic-bezier(.45,0,.25,1) infinite; }
  .pim.live.done .pim-sheen { opacity: 1; animation: pim-sheen 11s linear infinite; }
}
@keyframes pim-pulse { 0% { transform: scale(.4); opacity: .7; } 70%, 100% { transform: scale(1); opacity: 0; } }
@keyframes pim-comet { 0% { stroke-dashoffset: 0.05; } 70%, 100% { stroke-dashoffset: -1; } }
@keyframes pim-sheen { 0% { transform: translate3d(-100%, 0, 0); } 100% { transform: translate3d(100%, 0, 0); } }

/* Beyond the catalogue: three typographic columns under the map */
.pim-bey { margin-top: var(--space-xl); display: grid; gap: var(--space-lg); }
.pim-bey-h { font-family: var(--font-archivo); font-variation-settings: "wdth" 125; font-size: var(--fs-h3); font-weight: 650; letter-spacing: var(--tr-h3); line-height: var(--lh-h3); color: var(--ink); margin: 0; max-width: 22ch; text-wrap: balance; }
.pim-bey-sub { font-size: 0.9375rem; line-height: 1.6; color: var(--body); margin: var(--space-sm) 0 0; max-width: 40ch; }
.pim-bey-cols { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-md); }
.pim-bey-col { position: relative; padding-top: var(--space-sm); border-top: 1px solid var(--grey-warm); }
.pim-bey-col::before { content: ""; position: absolute; left: 0; top: -1px; width: 40px; height: 3px; background: var(--burgundy); }
.pim-bey-k { font-size: var(--fs-label); line-height: var(--lh-label); letter-spacing: var(--tr-label); text-transform: uppercase; font-weight: 600; color: var(--burgundy); font-family: var(--font-archivo), sans-serif; }
.pim-bey-t { margin: var(--space-xs) 0 0; font-family: var(--font-archivo); font-variation-settings: "wdth" 125; font-size: var(--fs-lead-lg); line-height: var(--lh-lead-lg); letter-spacing: var(--tr-lead-lg); font-weight: 600; color: var(--ink); text-wrap: balance; }
.pim-bey-p { margin: var(--space-xs) 0 0; font-size: 0.9375rem; line-height: 1.6; color: var(--body); max-width: 36ch; }
.pim-bey-cta { display: flex; flex-wrap: wrap; gap: var(--space-sm) var(--space-md); margin-top: var(--space-md); }
.pim-go { display: inline-flex; align-items: center; gap: var(--space-xs); min-height: 44px; font-weight: 600; font-size: 0.9375rem; color: var(--burgundy); border-bottom: 2px solid var(--burgundy); text-decoration: none; }
.pim-go svg { transition: transform 200ms cubic-bezier(.16,1,.3,1); }
.pim-go:hover svg { transform: translate3d(2px, -2px, 0); }
.pim-go:focus-visible { outline: 2px solid var(--burgundy); outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .pim-go svg { transition: none; } }
@media (min-width: 900px) {
  .pim-bey { grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: var(--space-xl); align-items: start; }
  .pim-bey-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-md); }
}
@media (min-width: 720px) {
  .pim-svg { width: 100%; margin-left: 0; }
}
@media (min-width: 900px) {
  .pim-head { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: var(--space-xl); }
}
@media (min-width: 720px) { .pim-reg { width: 11px; height: 11px; } }
`;

export default function PanIndiaMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useMaskRise(headingRef);

  /* Layer highlight: hover / focus peeks, click pins. Progressive enhancement: the finished map is
     fully visible with no interaction, and every legend row is a real button. */
  const [pin, setPin] = useState<Layer | null>(null);
  const [peek, setPeek] = useState<Layer | null>(null);
  const hl = peek ?? pin;
  const hover = (layer: Layer) => ({ onPointerEnter: () => setPeek(layer), onPointerLeave: () => setPeek(null) });

  /* looping pulse and travelling light run only while the section is on screen */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('live', e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(() => {
    const root = sectionRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(s, root);
      const img = q<HTMLElement>('.pim-img');
      const grat = q<SVGElement>('.pim-grat');
      const origin = q<SVGElement>('.pim-origin');
      const dArcs = q<SVGGElement>('.pim-a-d');
      const wArcs = q<SVGGElement>('.pim-a-w');
      const dEnds = q<SVGElement>('.pim-end-d');
      const wEnds = q<SVGElement>('.pim-end-w');
      const strokes = (g: SVGGElement) => Array.from(g.querySelectorAll('path'));
      [...dArcs, ...wArcs].forEach(g => gsap.set(strokes(g), { strokeDasharray: 1, strokeDashoffset: 1 }));
      gsap.set([...dEnds, ...wEnds, ...origin], { opacity: 0 });
      gsap.set(grat, { opacity: 0 });
      gsap.set(img, { opacity: 0, scale: 1.06, transformOrigin: '71% 38%' });

      const tl = gsap.timeline({
        defaults: { ease: EASINGS.out },
        scrollTrigger: { trigger: root.querySelector('.pim-frame'), start: 'top 72%', once: true },
        onComplete: () => root.classList.add('done'),
      });
      tl.to(img, { opacity: 1, scale: 1, duration: 2.2 }, 0)
        .to(grat, { opacity: 1, duration: 1.6 }, 0.3)
        .to(origin, { opacity: 1, duration: DURATIONS.medium }, 1.0);
      dArcs.forEach((g, i) => {
        const at = 1.3 + i * 0.05;
        tl.to(strokes(g), { strokeDashoffset: 0, duration: DURATIONS.medium, ease: EASINGS.powerInOut }, at);
        tl.to(dEnds[i], { opacity: 1, duration: DURATIONS.short }, at + DURATIONS.medium * 0.8);
      });
      const wStart = 1.3 + dArcs.length * 0.05 + 0.35;
      wArcs.forEach((g, i) => {
        const at = wStart + i * 0.17;
        tl.to(strokes(g), { strokeDashoffset: 0, duration: 1.7, ease: EASINGS.inOut }, at);
        tl.to(wEnds[i], { opacity: 1, duration: DURATIONS.short }, at + 1.5);
      });

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        root.classList.remove('done');
        gsap.set([...img, ...grat, ...origin, ...dEnds, ...wEnds, ...dArcs.flatMap(strokes), ...wArcs.flatMap(strokes)], { clearProps: 'all' });
      };
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="pim" aria-labelledby="map-heading" data-hl={hl ?? undefined}>
      <style>{CSS}</style>
      <div className="pim-inner">
        <div className="pim-head">
          <div>
            <div className="pim-label">Pan Bharat</div>
            <h2 id="map-heading" ref={headingRef} className="pim-h2">The catalogue is only where we begin.</h2>
            {/* COPY: drafted from verified facts (§5.10; custom development from sample/drawing/photo; Pan Bharat delivery network) — needs client approval */}
            <p className="pim-lead">
              <Highlight keywords={['Pan Bharat delivery network']}>
                {`Alok Plastics makes far more than the parts you see listed. We develop and supply parts to your sample or drawing, for equipment across many industries, and dispatch from ${site.contact.city} through our Pan Bharat delivery network.`}
              </Highlight>
            </p>
          </div>
          <ul className="pim-legend" aria-label="Map key. Choose a row to highlight that layer.">
            {LEGEND.map(({ layer, text }) => (
              <li key={layer}>
                <button
                  type="button"
                  aria-pressed={pin === layer}
                  onClick={() => setPin(p => (p === layer ? null : layer))}
                  onFocus={() => setPeek(layer)}
                  onBlur={() => setPeek(null)}
                  onPointerEnter={() => setPeek(layer)}
                  onPointerLeave={() => setPeek(null)}
                >
                  <span className="pim-sw" aria-hidden="true">
                    <svg width="32" height="20" viewBox="0 0 32 20">
                      <defs>
                        <linearGradient id="pim-sw" gradientUnits="userSpaceOnUse" x1="4" y1="14" x2="28" y2="6">
                          <stop offset="0%" style={{ stopColor: 'var(--map-arc-hot)' }} />
                          <stop offset="100%" style={{ stopColor: 'var(--rose-pale)' }} />
                        </linearGradient>
                      </defs>
                      {layer === 'origin' && (
                        <>
                          <circle cx="16" cy="10" r="7.5" fill="none" stroke="var(--map-origin)" strokeWidth="1" opacity="0.55" />
                          <circle cx="16" cy="10" r="3.6" fill="var(--map-origin)" />
                        </>
                      )}
                      {layer === 'domestic' && <path d="M4 15Q16 2 28 6" fill="none" stroke="url(#pim-sw)" strokeWidth="1.6" strokeLinecap="round" />}
                      {layer === 'world' && (
                        <>
                          <path d="M4 15Q14 1 27 5" fill="none" stroke="var(--rose-pale)" strokeWidth="1.6" strokeLinecap="round" />
                          <circle cx="27" cy="5" r="2.2" fill="var(--rose-pale)" />
                        </>
                      )}
                    </svg>
                  </span>
                  <span>{text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <figure style={{ margin: 0 }}>
          <div className="pim-frame">
            <div className="pim-stage">
              <img className="pim-img" src={MAP_SRC} width={3200} height={1262} alt="" loading="lazy" decoding="async" />
              <div className="pim-sheen" aria-hidden="true" />
              <svg
                className="pim-svg"
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                fill="none"
                role="img"
                aria-label="World map. Chandigarh is marked as the amber origin of the Pan Bharat delivery network. Fine arcs fan out across India for deliveries today, and paler arcs reach across the world: they show the regions beyond India that we can arrange delivery to."
              >
                <defs>
                  {domestic.map((a, i) => (
                    <linearGradient key={`gd${i}`} id={`pim-gd${i}`} gradientUnits="userSpaceOnUse" x1={ORIGIN.x} y1={ORIGIN.y} x2={a.end.x} y2={a.end.y}>
                      <stop offset="0%" style={{ stopColor: 'var(--map-arc-hot)' }} />
                      <stop offset="100%" style={{ stopColor: 'var(--rose-pale)' }} />
                    </linearGradient>
                  ))}
                  {world.map((a, i) => (
                    <linearGradient key={`gw${i}`} id={`pim-gw${i}`} gradientUnits="userSpaceOnUse" x1={ORIGIN.x} y1={ORIGIN.y} x2={a.end.x} y2={a.end.y}>
                      <stop offset="0%" style={{ stopColor: 'var(--map-arc-hot)', stopOpacity: 0.95 }} />
                      <stop offset="22%" style={{ stopColor: 'var(--rose-pale)', stopOpacity: 0.95 }} />
                      <stop offset="100%" style={{ stopColor: 'var(--rose-pale)', stopOpacity: 0.55 }} />
                    </linearGradient>
                  ))}
                  <radialGradient id="pim-heat" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" style={{ stopColor: 'var(--map-origin)', stopOpacity: 0.4 }} />
                    <stop offset="100%" style={{ stopColor: 'var(--map-origin)', stopOpacity: 0 }} />
                  </radialGradient>
                </defs>

                {/* graticule every 30 degrees, equator picked out, longitude / latitude ticks */}
                <g className="pim-grat">
                  <path d={GRATICULE} stroke="var(--rose-pale)" strokeOpacity="0.09" strokeWidth="0.7" />
                  <path d={EQUATOR} stroke="var(--rose-pale)" strokeOpacity="0.2" strokeWidth="0.8" strokeDasharray="2 5" />
                  {LON_TICKS.map(t => <text key={t.t} className="pim-tick" x={t.x} y={MAP_H - 10} textAnchor="middle">{t.t}</text>)}
                  {LAT_TICKS.map(t => <text key={t.t} className="pim-tick" x={12} y={t.y - 5}>{t.t}</text>)}
                </g>

                {/* domestic arcs: short, warm, dense. DOM order matters to the timeline: arcs and ends line up by index. */}
                <g className="pim-g pim-g-domestic" {...hover('domestic')}>
                  {domestic.map((a, i) => (
                    <g key={`d${i}`} className="pim-a-d">
                      <path d={a.d} pathLength={1} stroke="var(--map-arc-hot)" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
                      <path className="pim-arc-d" d={a.d} pathLength={1} stroke={`url(#pim-gd${i})`} strokeOpacity="0.95" strokeWidth="1.2" strokeLinecap="round" />
                    </g>
                  ))}
                  {domestic.map((a, i) => (
                    <g key={`h${i}`}><path className="pim-hit" d={a.d}><title>Pan Bharat delivery network, today</title></path></g>
                  ))}
                  {domestic.map((a, i) => (
                    <g key={`e${i}`} className="pim-end-d">
                      <circle cx={a.end.x} cy={a.end.y} r="3.4" fill="none" stroke="var(--rose-pale)" strokeOpacity="0.55" strokeWidth="0.8" />
                      <circle cx={a.end.x} cy={a.end.y} r="1.5" fill="var(--rose-pale)" />
                    </g>
                  ))}
                </g>

                {/* outward arcs: long, pale, fading with distance, a light travelling along each */}
                <g className="pim-g pim-g-world" {...hover('world')}>
                  {world.map((a, i) => (
                    <g key={`w${i}`} className="pim-a-w">
                      <path d={a.d} pathLength={1} stroke="var(--rose-pale)" strokeOpacity="0.1" strokeWidth="5" strokeLinecap="round" />
                      <path className="pim-arc-w" d={a.d} pathLength={1} stroke={`url(#pim-gw${i})`} strokeWidth="1.3" strokeLinecap="round" />
                    </g>
                  ))}
                  {world.map((a, i) => (
                    <path key={`c${i}`} className="pim-comet" d={a.d} pathLength={1} stroke="var(--surface)" strokeWidth="2.4" style={{ animationDelay: `${(i * 0.55).toFixed(2)}s` }} />
                  ))}
                  {world.map((a, i) => (
                    <g key={`wh${i}`}><path className="pim-hit" d={a.d}><title>The ambition: a globally recognised Indian manufacturing brand</title></path></g>
                  ))}
                  {world.map((a, i) => (
                    <g key={`we${i}`} className="pim-end-w">
                      <circle cx={a.end.x} cy={a.end.y} r="7" fill="none" stroke="var(--rose-pale)" strokeOpacity="0.4" strokeWidth="0.9" />
                      <circle cx={a.end.x} cy={a.end.y} r="3" fill="var(--burgundy-night)" stroke="var(--rose-pale)" strokeWidth="1.1" />
                      <circle cx={a.end.x} cy={a.end.y} r="1.2" fill="var(--rose-pale)" />
                    </g>
                  ))}
                </g>

                {/* origin: Chandigarh */}
                <g className="pim-origin">
                  <circle cx={ORIGIN.x} cy={ORIGIN.y} r="62" fill="url(#pim-heat)" />
                  <circle className="pim-ring" cx={ORIGIN.x} cy={ORIGIN.y} r="26" stroke="var(--map-origin)" strokeWidth="1.2" />
                  <circle className="pim-ring b" cx={ORIGIN.x} cy={ORIGIN.y} r="26" stroke="var(--map-origin)" strokeWidth="1.2" />
                  <circle className="pim-dot" cx={ORIGIN.x} cy={ORIGIN.y} r="4.6" fill="var(--map-origin)" stroke="var(--rose-pale)" strokeWidth="1.4" />
                  <g className="pim-leader">
                    <path d={`M${ORIGIN.x + 4} ${ORIGIN.y - 5}L${ORIGIN.x + 26} ${ORIGIN.y - 30}`} stroke="var(--rose-pale)" strokeOpacity="0.75" strokeWidth="0.9" />
                    <rect x={ORIGIN.x + 26} y={ORIGIN.y - 62} width="132" height="40" fill="var(--burgundy-night)" fillOpacity="0.86" stroke="var(--rose-pale)" strokeOpacity="0.4" strokeWidth="0.8" />
                    <path d={`M${ORIGIN.x + 26} ${ORIGIN.y - 62}h14`} stroke="var(--rose)" strokeWidth="2" />
                    <text className="pim-lbl" x={ORIGIN.x + 38} y={ORIGIN.y - 45} fontSize="12.5" fontWeight="650" letterSpacing="2.4">CHANDIGARH</text>
                    <text className="pim-lbl" x={ORIGIN.x + 38} y={ORIGIN.y - 29} fontSize="10" letterSpacing="0.8" opacity="0.72">30.73° N · 76.78° E</text>
                  </g>
                </g>
              </svg>
            </div>
            <span className="pim-reg tl" aria-hidden="true" />
            <span className="pim-reg bl" aria-hidden="true" /><span className="pim-reg br" aria-hidden="true" />
          </div>

          <figcaption className="pim-foot">
            <p className="pim-note">Beyond India, we can arrange delivery to these regions as well.</p>
          </figcaption>
        </figure>

        {/* Beyond the catalogue: custom parts, many industries, repeat orders */}
        <div className="pim-bey">
          <div>
            <h3 className="pim-bey-h">More made here than any catalogue shows.</h3>
            <p className="pim-bey-sub">The catalogue is where most buyers begin. If your part is not listed, it may still be one we can make.</p>
          </div>
          <div>
            <ul className="pim-bey-cols">
              <li className="pim-bey-col">
                <span className="pim-bey-k">Made to your sample</span>
                <p className="pim-bey-t">Bring a sample, drawing or photo.</p>
                <p className="pim-bey-p">We develop the part and supply it, from mould development onward.</p>
              </li>
              <li className="pim-bey-col">
                <span className="pim-bey-k">Many industries</span>
                <p className="pim-bey-t">Not just coolers and freezers.</p>
                <p className="pim-bey-p">Parts for the industries we serve, wherever a plastic part has a job to do.</p>
              </li>
              <li className="pim-bey-col">
                <span className="pim-bey-k">Repeat orders</span>
                <p className="pim-bey-t">Ordered once, ordered again.</p>
                <p className="pim-bey-p">Buyers across India come back with the next order, and we dispatch it the same way.</p>
              </li>
            </ul>
            <div className="pim-bey-cta">
              <Link href="/enquiry/" className="pim-go">Send a sample or drawing <ArrowUpRight size={18} weight="light" aria-hidden="true" /></Link>
              <Link href="/industries/" className="pim-go">See the industries we serve <ArrowUpRight size={18} weight="light" aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
