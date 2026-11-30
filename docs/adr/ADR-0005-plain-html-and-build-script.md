# ADR-0005 Plain HTML and D3, With a Small Build Script

## Status

Accepted (2026-11-30, by the owner). Supersedes the proposed use of Eleventy.

## Context

Naturalis needs one crawlable, printable page per entity (readable without
JavaScript), JSON indexes for the instruments and search, and a handful of
interactive D3 instruments. The owner works in HTML and D3, as in
Calendrica, and does not want to learn a site generator. Content
validation already needs a Node script.

## Decision

- Hand-written HTML pages and CSS (design tokens), D3 7.x instruments as
  vanilla ES modules, as in Calendrica.
- A small Node build script (`scripts/build.js`, target ~150–300 lines)
  validates the YAML content, then writes one HTML page per entity and
  index using **plain JavaScript template strings** (with HTML escaping),
  plus the JSON indexes, into `dist/`.
- A tiny local server (like Calendrica's `scripts/serve.js`) for
  development; GitHub Actions runs the build and deploys `dist/` to
  GitHub Pages.

## Consequences

One small, readable build step and no framework; every page still exists
as real HTML. Template helpers (layout, header, evidence badge) are plain
functions. If templates grow complicated, revisit a generator (Eleventy)
in a new ADR.

## Alternatives considered

Eleventy (capable, but another tool to learn for little gain at this
size); a Calendrica-style single page rendering entities from JSON in the
browser (rejected: entity content hidden from search and print, larger
payloads); SPA frameworks (rejected: unnecessary complexity).
