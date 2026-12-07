import type { SiteConfig } from './types';

// Alok Plastics — Site configuration
// All TODO(client) values must be provided before launch — see docs/client-questions.md

export const site: SiteConfig = {
  name: 'Alok Plastics',

  tagline: {
    // LOCKED — §2.7. विश्वय is the approved brand spelling; do not "correct" it
    devanagari: 'भारते शिल्पितम्, विश्वय निर्मितम्',
    english: 'Crafted in Bharat, made for the world.',
  },

  domain: 'https://www.alok-plastics.com',
  foundingYear: 1998,

  owners: [
    { name: 'Gopal Kumar', title: 'Owner', photo: '/images/leadership/gopal-kumar-owner', photoAlt: 'Gopal Kumar, Owner of Alok Plastics, seated in the Alok Plastics office' },
    { name: 'Aalok Kumar', title: 'CEO', photo: '/images/leadership/aalok-kumar-ceo', photoAlt: 'Aalok Kumar, CEO of Alok Plastics, seated in the Alok Plastics office' },
  ],

  contact: {
    address: 'Plot No-06, Industrial Area Phase II, Ram Darbar',
    city: 'Chandigarh',
    state: 'Chandigarh',
    pincode: '160003',
    country: 'India',
    phone: '+91 74794 97003',   // client catalogue — verified
    phone2: '+91 99157 45414',  // client catalogue — secondary line
    whatsapp: process.env.NEXT_PUBLIC_CLIENT_WHATSAPP || '917479497003',
    email: 'alokplastics24@gmail.com', // client catalogue — verified
    mapsUrl: null,     // TODO(client): exact Google Maps place URL (the map falls back to an address search until set)
    gstin: null,       // TODO(client): GSTIN
    geo: null,         // TODO(client): { lat, lng } of the unit — JSON-LD omits geo until set
  },

  // B2B pricing varies by quantity — show "Get a Quote" not list prices
  // TODO(client): confirm whether list prices may be shown publicly
  showPrices: false,

  hero: {
    media: {
      mode: 'video',   // 'auto' | 'video' | 'poster' | 'ambient'
      // 'auto' → video if sources exist + device qualifies; else poster; else ambient
      video: {
        webm: null, // H.264 mp4 plays everywhere
        mp4: '/media/alok-hero.mp4',
        mobileMp4: '/media/alok-hero-mobile.mp4', // 854px, ~5MB
      },
      poster: '/media/alok-hero-poster.jpg', // first frame of the hero film, 1920px
      photo: '/images/hero/home.webp', // generated 16:9 still (1920x1080)
      // 'dark' = white text + bright logo in navbar. Required whenever footage plays:
      // measured across the full loop, --ink over the scrim lands between 1.25:1 and
      // 3.5:1 (illegible), while white holds 14:1 or better on every frame.
      tone: 'dark',
    },
    eyebrow: 'Alok Plastics · Spare parts',
    headline: ['Every cold glass', 'starts with a part', 'you never see.'],
    headlineAccent: 'you never see.',
    sub: 'We make the parts inside water coolers, display counters and deep freezers: float valves, F-bushes, connecting bushes, gaskets and more, in nylon, HDPE, PPCP and brass. Need something specific? We also manufacture custom parts to your sample or drawing.',
    ctas: {
      primary: 'Send Your Requirement',
      tertiary: 'Browse products',
    },
    rail: {
      facts: ['Est. 1998', 'Chandigarh'],
      index: ['Water coolers', 'Display counters', 'Deep freezers'],
    },
  },

  // Proof points — verbatim from §5.5, the ONLY numbers allowed
  proof: [
    {
      value: '20 Cr+',
      label: 'Products successfully delivered',
      isNumeric: true,
      numericValue: 20,
    },
    {
      value: '70%+',
      label: 'Repeat customers',
      isNumeric: true,
      numericValue: 70,
    },
    {
      value: '1998',
      label: 'Manufacturing since',
      isNumeric: true,
      numericValue: 1998,
    },
    {
      value: '100%',
      label: 'Commitment to quality & trust',
      isNumeric: true,
      numericValue: 100,
    },
    {
      value: 'Pan Bharat',
      label: 'Delivery network',
      isNumeric: false,
    },
    {
      value: 'Quarter-on-Quarter',
      label: 'Production growth',
      isNumeric: false,
    },
    {
      value: 'Automatic Moulding Machines',
      label: 'Consistent quality & faster production',
      isNumeric: false,
    },
    {
      value: 'Zero Defect Tolerance',
      label: 'Rigorous quality assurance & testing',
      isNumeric: false,
    },
  ],

  analytics: {
    ga4Id: 'G-MHWJV9XTKD',  // GA4 measurement ID — scripts load only when set
    gtmId: 'GTM-TRD7C88T',  // GTM container ID — loads only when set
  },

  social: {
    instagram: null,  // TODO(client)
    linkedin: 'https://www.linkedin.com/company/alokplastics/',
    facebook: null,   // TODO(client)
    youtube: null,    // TODO(client)
  },
};

/* ── Manufacturer snapshot (home About) — facts supplied by the client ── */

export const manufacturerSnapshot = {
  name: 'Alok Plastics',
  descriptor: 'Precision Plastic Components for OEMs & Replacements',
  rows: [
    { label: 'Works', value: `${site.contact.address}, ${site.contact.city}` },
    { label: 'Process', value: 'Moulds + Plastic Granules' },
    { label: 'Business Type', value: 'B2B Manufacturing' },
  ],
} as const;

/* ── Contact formatting helpers (no values invented — read from site.contact) ── */

type Contact = SiteConfig['contact'];

/** "Chandigarh 160003" — city/state de-duplicated when equal (case-insensitive). */
export function formatCityLine(c: Contact = site.contact): string {
  const sameAsCity = !c.state || c.state.trim().toLowerCase() === c.city.trim().toLowerCase();
  const place = sameAsCity ? c.city : `${c.city}, ${c.state}`;
  return c.pincode ? `${place} ${c.pincode}` : place;
}

/** Two display lines: street address, then "City[, State] — PIN, Country". */
export function formatAddressLines(c: Contact = site.contact): [string, string] {
  const line2 = c.country ? `${formatCityLine(c)}, ${c.country}` : formatCityLine(c);
  return [c.address, line2];
}

/** Single-string address, e.g. for aria-labels or plain-text fallbacks. */
export function formatAddress(c: Contact = site.contact): string {
  return formatAddressLines(c).join(', ');
}

/** tel: href with spaces/punctuation stripped (keeps leading +). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** True when a Maps URL is an embeddable (iframe) URL rather than a place link. */
export function isEmbeddableMapsUrl(url: string): boolean {
  return /\/maps\/embed|[?&]output=embed/.test(url);
}

/**
 * Link that opens the location in Google Maps (new tab). Uses site.contact.mapsUrl when it is a
 * place link; otherwise a Google Maps search URL built from the address (works while mapsUrl is null).
 */
export function mapsHref(c: Contact = site.contact): string {
  if (c.mapsUrl && !isEmbeddableMapsUrl(c.mapsUrl)) return c.mapsUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formatAddress(c))}`;
}

/** Keyless Google Maps iframe URL built from the address (or the place URL's own embed form when set). */
export function mapsEmbedHref(c: Contact = site.contact): string {
  if (c.mapsUrl && isEmbeddableMapsUrl(c.mapsUrl)) return c.mapsUrl;
  return `https://www.google.com/maps?q=${encodeURIComponent(`${site.name}, ${formatAddress(c)}`)}&z=16&output=embed`;
}

export const MAPS_ARIA_LABEL = 'Open Alok Plastics location in Google Maps';
