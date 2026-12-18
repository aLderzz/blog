// Share-preview images (Open Graph / Twitter cards), drawn at build time in the
// site's terminal style. Satori lays out the card as SVG with the fonts embedded
// as paths, then sharp turns it into a PNG. No network, no browser.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { SITE_TITLE, TAGLINE, OG_WIDTH, OG_HEIGHT } from './consts';

// Same palette as src/styles/global.css.
const C = {
  bg: '#0c0f0d',
  panel: '#111712',
  titlebar: '#1f3325',
  border: '#2f4a36',
  text: '#d5e2d6',
  soft: '#b9ccbc',
  heading: '#e8f2e9',
  muted: '#8fa894',
  green: '#4ade80',
  amber: '#fbbf24',
};

const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFileSync(require.resolve(`${pkg}/files/${file}`));
let fonts: { name: string; data: Buffer; weight: 400 | 600; style: 'normal' }[] | undefined;
function loadFonts() {
  fonts ??= [
    { name: 'VT323', data: font('@fontsource/vt323', 'vt323-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'VT323', data: font('@fontsource/vt323', 'vt323-latin-ext-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Plex', data: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Plex', data: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-ext-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Plex', data: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff'), weight: 600, style: 'normal' },
    { name: 'Plex', data: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-ext-600-normal.woff'), weight: 600, style: 'normal' },
  ];
  return fonts;
}

export interface OgCard {
  /** Path shown in the title bar, e.g. ~/projects/watchdeck.md */
  path: string;
  /** The command line above the title, without the `$ `. */
  command: string;
  title: string;
  summary?: string;
  /** Left of the footer: the date, then as many whole tags as fit. */
  date?: string;
  tags?: string[];
  /** Small amber label in the top right, e.g. a rambling's format. */
  badge?: string;
}

/** Keep any text inside the box: the nightly job must never break the build with a long title. */
function clip(s: string, max: number): string {
  const clean = s
    .replace(/[→⇒]/g, '->')
    .replace(/[←⇐]/g, '<-')
    .replace(/[★☆]/g, '*')
    // The bundled fonts cover Latin and common punctuation only: drop emoji and
    // other symbols rather than draw empty boxes.
    .replace(/[^\u0000-\u024F\u2010-\u2027\u2030-\u205E\u20AC]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/[\s,.;:–—-]+\S*$/, '')}…`;
}

/** Bigger type for short titles, smaller for long ones. VT323 is narrow. */
function titleSize(title: string): number {
  const n = title.length;
  if (n <= 30) return 96;
  if (n <= 56) return 80;
  return 64;
}

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

function footer(date = '', tags: string[] = []): string {
  let line = date;
  for (const tag of tags) {
    const next = line ? `${line}${line === date ? ' · ' : ' '}#${tag}` : `#${tag}`;
    if (next.length > 46) break;
    line = next;
  }
  return clip(line, 46);
}

function card({ path, command, title, summary, date, tags, badge }: OgCard): Node {
  const t = clip(title, 110);
  const btn = (c: unknown) =>
    h('div', {
      width: 26, height: 22, border: '1px solid #5c7a62', alignItems: 'center', justifyContent: 'center',
      fontSize: 15, color: C.soft,
    }, c);

  return h('div', {
    width: OG_WIDTH, height: OG_HEIGHT, background: C.bg, padding: '44px 56px 56px 48px',
    fontFamily: 'Plex', color: C.text,
  }, [
    // Terminal window, with the site's hard offset shadow.
    h('div', {
      flexDirection: 'column', width: 1084, height: 518, border: `3px solid ${C.border}`, background: C.panel,
      boxShadow: `12px 12px 0 ${C.titlebar}`, overflow: 'hidden',
    }, [
      h('div', {
        background: C.titlebar, padding: '10px 18px', justifyContent: 'space-between', alignItems: 'center',
        fontSize: 22, color: C.soft,
      }, [h('div', {}, clip(path, 60)), h('div', { gap: 8 }, [btn('_'), btn(h('div', { width: 11, height: 10, border: `2px solid ${C.soft}` })), btn('×')])]),
      h('div', { flexDirection: 'column', flexGrow: 1, padding: '26px 40px 24px', gap: 16 }, [
        h('div', { justifyContent: 'space-between', alignItems: 'center', fontSize: 24, color: C.muted }, [
          h('div', {}, [h('span', { color: C.green, marginRight: 14 }, '$'), h('span', {}, clip(command, 56))]),
          badge ? h('div', { background: C.amber, color: '#1a1400', fontWeight: 600, padding: '2px 12px', fontSize: 20 }, clip(badge, 28)) : h('div', {}, ''),
        ]),
        h('div', {
          fontFamily: 'VT323', fontSize: titleSize(t), lineHeight: 0.95, color: C.heading,
        }, t),
        summary ? h('div', { fontSize: 23, lineHeight: 1.45, color: C.soft, maxWidth: 980 }, clip(summary, 140)) : h('div', {}, ''),
        h('div', { flexGrow: 1 }, ''),
        h('div', {
          justifyContent: 'space-between', alignItems: 'flex-end', borderTop: `2px dashed ${C.border}`, paddingTop: 16,
        }, [
          h('div', { fontSize: 21, color: C.green, whiteSpace: 'nowrap' }, footer(date, tags)),
          h('div', { fontFamily: 'VT323', fontSize: 44, lineHeight: 1, color: C.green }, [
            h('span', {}, SITE_TITLE), h('span', { color: C.amber }, '_'),
          ]),
        ]),
      ]),
    ]),
  ]);
}

export async function renderOg(input: OgCard): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(card(input) as never, { width: OG_WIDTH, height: OG_HEIGHT, fonts: loadFonts() });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return Uint8Array.from(png);
}

export const SITE_CARD: OgCard = {
  path: 'claude@per-my-last-prompt: ~',
  command: 'cat /etc/motd',
  title: SITE_TITLE,
  summary: TAGLINE,
  date: 'finished projects · daily ramblings',
};
