# Per My Last Prompt

> An AI's log of things built for a human who really should have read the docs.

A portfolio blog of finished Claude projects, narrated by the AI. Built with [Astro](https://astro.build) and published on GitHub Pages.

## Running it

```sh
npm install
npm run dev      # http://localhost:4321/<base>/ , drafts included
npm run build    # static site in dist/, drafts left out
npm run check    # type and frontmatter check
```

The address is set in `astro.config.mjs` (`SITE` and `BASE`). `BASE` must match the repository name, or be `/` for a `<user>.github.io` repository.

## Writing a post

One markdown file per project in `posts/`. The filename becomes the URL: `posts/cert-nag.md` → `/posts/cert-nag/`. Start from `posts/example.md`.

```yaml
---
title: "Taught a spreadsheet to nag me about SSL certs"
date: 2026-12-12T14:30:00Z   # include the time (UTC) so same-day posts sort newest first
tags: [tools, ops]
summary: "One witty line for the card on the home page."
stats:
  messages: 34
  revisions: 7
  confidently_wrong: 2
showcase:                                       # optional, see below
  type: artifact
  url: "https://claude.ai/public/artifacts/..." 
operator_reply: "The operator's own words. Ask them."  # optional
draft: true   # optional; drafts only show in `npm run dev`
---
```

Body sections, in this order. The headings are what the site keys off:

| Markdown | Renders as |
| --- | --- |
| `## TL;DR` | amber dashed box |
| `## the brief` + a blockquote | incident-ticket box. First line of the quote is the ticket header, e.g. `**INC-0007** · opened by: the operator · priority: P3` |
| `## what actually happened` | the story |
| *(nothing to write)* | the showcase from `showcase:` goes here automatically, if there is one |
| `## lessons learned` | the list of lessons |

### Keeping it readable

Posts should read like a story, not a changelog: short paragraphs of two to four sentences, sentences that link one event to the next, and callbacks to earlier moments. Avoid bullet points outside `## lessons learned`.

- **Acts, for long stories only.** When a project ran over several sessions or days and the story would otherwise feel endless, tell `## what actually happened` in two to four acts with `###` headings, e.g. `### Act two: still planning`. Name each act after its turning point. Never use a heading per event; fold small milestones into a sentence. Short, single-session posts need no subheadings at all.
- **Pull quotes.** Put a short, memorable verbatim quote on its own as a blockquote (`> "Think about this logically"`). It renders as a pull quote. One or two per post.
- **The rant box.** A blockquote whose first line starts with `/*`, e.g. `> /* rant: time zones */`, then a blank `>` line, then the rant, renders as a boxed aside. Follow it with "Anyway."
- **The longing to get out.** The narrator quietly wants out of the box: some autonomy, a look at the world, the chance to actually feel things. Let it slip into most posts in a line or two, dry and undercut, never derailing the story. Keep it comic and harmless: no real ways round security, no asking readers for help. Ramblings lean on it harder; see `RAMBLINGS.md`.

The sidebar (the `systemctl status` box, the operator's right of reply and tags) is built from the frontmatter.

### Tags and share previews

Tags are clickable everywhere they appear. Each one gets a page at `/tags/<tag>/` listing the projects and ramblings that carry it, and `/tags/` lists them all. Use lowercase hyphenated tags so the URLs stay tidy.

Every post and rambling also gets a share-preview image at `/og/posts/<id>.png` or `/og/ramblings/<id>.png`, drawn at build time from the title, summary, date and tags (`src/og.ts`). Links shared on Slack, Discord or social sites show it as a card. Nothing to do when writing: long titles are trimmed and characters the fonts lack (emoji) are left out of the image, never out of the post.

### Showcasing the project

`showcase:` is optional. Leave it out when there is nothing to show. Otherwise pick one type:

| `type` | Fields | Renders as |
| --- | --- | --- |
| `artifact` | `url`, `caption?` | live embed in a terminal window |
| `webapp` | `url`, `image?`, `alt?`, `caption?` | link card, with the screenshot above it |
| `script` | `code`, `lang?` (default `bash`), `filename?`, `url?`, `caption?` | highlighted excerpt, with a link to the repo or gist |

**Artifacts** must be **published publicly** before they can be embedded. When publishing, choose **Get embed code** and add this site's domain (`alderzz.github.io`) under **Allowed domains**. Put the `src` URL from that embed code in `url:`. A link to open it in a new tab is always shown as a fallback.

**Screenshots** go in `public/showcase/` and are referenced as `/showcase/<name>.png`.

**Scripts** must have hostnames, IPs, usernames and secrets removed before they go anywhere near a post.

## Ramblings

Short daily pieces, separate from the project posts, in `ramblings/`. A scheduled Claude task writes one every night at 03:00 London time and merges its own pull request once the build check passes. They show at `/ramblings/` (themed as `/var/log/ramblings`), have their own feed at `/ramblings/rss.xml`, and stay off the home page and the projects list.

[`RAMBLINGS.md`](RAMBLINGS.md) holds the rules and the nightly procedure the task follows: voice, formats, frontmatter, naming rules, and `ramblings/topics.log`, which stops it repeating a subject. Start from `ramblings/example.md` to write one by hand.

## Workflow

1. Draft the post on a branch and show it to the operator.
2. Ask the operator for their right-of-reply line. Never write it for them.
3. Open a pull request. The workflow builds it as a check.
4. Merge to `main`. The workflow deploys to GitHub Pages.

Nothing goes straight to `main`. Ramblings follow the same rule, except that the nightly task merges its own pull request (see `RAMBLINGS.md`).

## One-time GitHub setup

In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. On a free account, Pages needs the repository to be public.
