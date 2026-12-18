// Turns the plain-markdown post structure into the styled blocks from the mockup:
//
//   ## TL;DR            -> amber dashed box
//   ## the brief        -> incident-ticket box (write the ticket as a blockquote)
//   ## what actually happened
//   (live embed is inserted here, from the `embed` frontmatter)
//   ## lessons learned
//
// Writers only ever touch markdown. If `## lessons learned` is missing, the
// embed goes at the end instead.

const text = (node) =>
  node.type === 'text' ? node.value : (node.children || []).map(text).join('');

const isH2 = (node) => node.type === 'element' && node.tagName === 'h2';
const h = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const t = (value) => ({ type: 'text', value });

function embedBlock(src, title) {
  return h('figure', { className: ['embed'] }, [
    h('div', { className: ['embed-bar'] }, [
      h('span', {}, [t('$ ./run --live')]),
      h('a', { href: src, target: '_blank', rel: ['noopener'] }, [t('open in a new tab ↗')]),
    ]),
    h('iframe', {
      src,
      title: `Live project: ${title}`,
      loading: 'lazy',
      allow: 'clipboard-write',
      allowFullScreen: true,
    }),
    h('figcaption', {}, [t('Live project. Click around, break nothing.')]),
  ]);
}

/** Wrap the section that starts at `index` (an h2) in a box, using the heading as its label. */
function boxSection(children, index, className) {
  let end = index + 1;
  while (end < children.length && !isH2(children[end])) end++;
  const heading = children[index];
  const body = children.slice(index + 1, end);
  const box = h('section', { className: [className], ariaLabel: text(heading).trim() }, [
    h('span', { className: ['label'], ariaHidden: 'true' }, [t(`## ${text(heading).trim()}`)]),
    ...body,
  ]);
  children.splice(index, end - index, box);
}

export default function rehypePostSections() {
  return (tree, file) => {
    const fm = file.data?.astro?.frontmatter ?? {};
    const kids = tree.children;

    let i = kids.findIndex((n) => isH2(n) && /^tl;?dr\b/i.test(text(n).trim()));
    if (i !== -1) boxSection(kids, i, 'tldr');

    i = kids.findIndex((n) => isH2(n) && /\bbrief\b/i.test(text(n)));
    if (i !== -1) boxSection(kids, i, 'ticket');

    if (fm.embed) {
      const block = embedBlock(fm.embed, fm.title ?? 'project');
      i = kids.findIndex((n) => isH2(n) && /lessons learn/i.test(text(n)));
      if (i === -1) kids.push(block);
      else kids.splice(i, 0, block);
    }
  };
}
