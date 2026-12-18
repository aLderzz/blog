// Inserts the post's showcase (from the `showcase` frontmatter) just before
// `## lessons learned`, or at the end if that heading is missing. One of:
//
//   artifact -> live claude.ai embed in a terminal window
//   webapp   -> link card with an optional screenshot
//   script   -> the key excerpt as a highlighted terminal code block,
//               with an optional link to the repo or gist
//
// No `showcase` means nothing is inserted. This runs as a remark plugin, before
// syntax highlighting, so script excerpts get the same highlighting as any
// other fenced code block.

const el = (hName, hProperties = {}, children = []) => ({ type: 'showcase', data: { hName, hProperties }, children });
const empty = (hName, hProperties = {}) => ({ type: 'showcase', data: { hName, hProperties, hChildren: [] }, children: [] });
const text = (value) => ({ type: 'text', value });
const link = (url, label) => ({
  type: 'link', url, children: [text(label)],
  data: { hProperties: { target: '_blank', rel: ['noopener'] } },
});

const plain = (node) => ('value' in node ? node.value : (node.children || []).map(plain).join(''));

function bar(prompt, href, label = 'open in a new tab ↗') {
  return el('div', { className: ['embed-bar'] }, [el('span', {}, [text(prompt)]), ...(href ? [link(href, label)] : [])]);
}

function caption(value) {
  return el('figcaption', {}, [text(value)]);
}

function artifact(s, title) {
  return el('figure', { className: ['embed', 'showcase-artifact'] }, [
    bar('$ ./run --live', s.url),
    empty('iframe', {
      src: s.url,
      title: `Live project: ${title}`,
      loading: 'lazy',
      allow: 'clipboard-write',
      allowFullScreen: true,
    }),
    caption(s.caption ?? 'Live project. Click around, break nothing.'),
  ]);
}

function webapp(s, title, base) {
  const host = new URL(s.url).host;
  const img = s.image
    ? [el('a', { href: s.url, target: '_blank', rel: ['noopener'], className: ['shot'] }, [
        empty('img', { src: withBase(s.image, base), alt: s.alt ?? `Screenshot of ${title}`, loading: 'lazy' }),
      ])]
    : [];
  return el('figure', { className: ['embed', 'showcase-webapp'] }, [
    bar(`$ curl -I ${host}`, s.url, 'visit ↗'),
    ...img,
    el('div', { className: ['webapp-card'] }, [
      el('span', { className: ['webapp-status'] }, [text('HTTP/2 200 OK')]),
      link(s.url, s.url.replace(/^https?:\/\//, '').replace(/\/$/, '')),
    ]),
    ...(s.caption ? [caption(s.caption)] : []),
  ]);
}

function script(s) {
  const name = s.filename ?? 'script';
  return el('figure', { className: ['embed', 'showcase-script'] }, [
    bar(`$ cat ${name}`, s.url, 'full source ↗'),
    { type: 'code', lang: s.lang ?? 'bash', value: s.code.replace(/\n$/, '') },
    caption(s.caption ?? 'The interesting bit. Hostnames, IPs, usernames and secrets removed.'),
  ]);
}

/** Paths under public/ get the site base; full URLs are left alone. */
function withBase(path, base) {
  if (/^https?:\/\//.test(path)) return path;
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

export default function remarkShowcase({ base = '/' } = {}) {
  return (tree, file) => {
    const fm = file.data?.astro?.frontmatter ?? {};
    const s = fm.showcase;
    if (!s || !s.type) return;
    const title = fm.title ?? 'project';

    let block;
    if (s.type === 'artifact' && s.url) block = artifact(s, title);
    else if (s.type === 'webapp' && s.url) block = webapp(s, title, base);
    else if (s.type === 'script' && s.code) block = script(s);
    if (!block) return;

    const kids = tree.children;
    const i = kids.findIndex((n) => n.type === 'heading' && n.depth === 2 && /lessons learn/i.test(plain(n)));
    if (i === -1) kids.push(block);
    else kids.splice(i, 0, block);
  };
}
