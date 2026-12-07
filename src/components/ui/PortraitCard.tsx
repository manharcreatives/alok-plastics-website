/**
 * PortraitCard: a leadership portrait with a slow, expensive reveal.
 *
 * Frame: a cut-corner (brand fold) photograph on burgundy-night, with a hairline offset frame behind it.
 * Caption (kicker, name, title) sits on a burgundy-night gradient at the foot of the photo.
 * Motion (once, on scroll-in): a burgundy cover lifts off the photo, the photo settles from 1.14 to 1,
 * the name rises out of a mask and the hairline draws. On a fine pointer the photo drifts a few pixels
 * against the cursor, and a soft sheen crosses it on hover. transform / opacity only.
 * Reduced motion: the finished card, no drift, no sheen.
 *
 * Include PORTRAIT_CSS (./portraitCss) once on any page that renders a PortraitCard.
 */

'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, DURATIONS, EASINGS } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);


interface Props {
  /** photo path without extension; expects <photo>.webp (1200w) and <photo>-600.webp (600w) */
  photo: string;
  alt: string;
  name: string;
  title: string;
  kicker?: string;
  tone?: 'light' | 'dark';
  size?: 'md' | 'sm';
  caption?: boolean;
  priority?: boolean;
  /** extra seconds before the reveal starts (stagger between siblings) */
  delay?: number;
  sizes?: string;
  className?: string;
}

export default function PortraitCard({
  photo, alt, name, title, kicker, tone = 'light', size = 'md', caption = true, priority = false, delay = 0,
  sizes = '(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 92vw', className,
}: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends Element>(s: string) => el.querySelector<T>(s);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cover = q('.pc-cover');
      const img = q<HTMLImageElement>('.pc-img');
      const nameEl = q('.pc-name');
      const rule = q('.pc-rule');
      const role = q('.pc-role');
      const kick = q('.pc-kick');
      if (!cover || !img) return;

      gsap.set(cover, { scaleY: 1 });
      gsap.set(img, { scale: 1.14 });
      gsap.set([kick, role].filter(Boolean), { opacity: 0, y: 12 });
      if (nameEl) gsap.set(nameEl, { yPercent: 110 });
      if (rule) gsap.set(rule, { scaleX: 0 });

      const tl = gsap.timeline({
        delay,
        defaults: { ease: EASINGS.out },
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
      tl.to(cover, { scaleY: 0, duration: 1.15, ease: EASINGS.inOut }, 0)
        .to(img, { scale: 1, duration: 1.9, ease: EASINGS.out }, 0)
        .to(kick, { opacity: 1, y: 0, duration: DURATIONS.medium }, 0.7)
        .to(nameEl, { yPercent: 0, duration: DURATIONS.long }, 0.75)
        .to(rule, { scaleX: 1, duration: DURATIONS.medium, ease: EASINGS.powerInOut }, 0.95)
        .to(role, { opacity: 1, y: 0, duration: DURATIONS.medium }, 1.05);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        gsap.set([cover, img, nameEl, rule, role, kick].filter(Boolean), { clearProps: 'all' });
      };
    });

    /* pointer drift: the photo moves a few pixels against the cursor (fine pointers only) */
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const img = q<HTMLImageElement>('.pc-img');
      if (!img) return;
      const mx = gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3.out' });
      const my = gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx(-((e.clientX - r.left) / r.width - 0.5) * 14);
        my(-((e.clientY - r.top) / r.height - 0.5) * 14);
      };
      const leave = () => { mx(0); my(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });

    return () => mm.revert();
  }, { scope: root });

  return (
    <figure
      ref={root}
      className={['pc', tone === 'dark' ? 'pc--dark' : '', size === 'sm' ? 'pc--sm' : '', caption ? '' : 'pc--nocap', className ?? ''].filter(Boolean).join(' ')}
    >
      <div className="pc-photo">
        <img
          className="pc-img"
          src={`${photo}.webp`}
          srcSet={`${photo}-600.webp 600w, ${photo}.webp 1200w`}
          sizes={sizes}
          width={1200}
          height={1500}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="pc-tint" aria-hidden="true" />
        <span className="pc-shade" aria-hidden="true" />
        <span className="pc-sheen" aria-hidden="true" />
        {kicker && <span className="pc-kick">{kicker}</span>}
        <figcaption className="pc-cap">
          <span className="pc-name-m"><span className="pc-name">{name}</span></span>
          <span className="pc-rule" aria-hidden="true" />
          <span className="pc-role"><b>{title}</b><span>Alok Plastics</span></span>
        </figcaption>
        <span className="pc-cover" aria-hidden="true" />
      </div>
    </figure>
  );
}
