# ADR-0001 Repository Strategy

## Status

Accepted (2026-11-30, by the owner)

## Context

Naturalis reuses Calendrica's calculation code and some viewer instruments. Three approaches were compared in [01 §3](../01-calendrica-reuse-assessment.md): fork, monorepo, independent apps with a shared library. Calendrica deploys from its repository root on GitHub Pages with no build, is marked UNLICENSED, and contains code derived from Calendrical Calculations; Naturalis keeps commercial options open.

## Decision

Naturalis is a **separate repository** (`naturalis`, later `davesbrains/naturalis`), independently built and deployed. No monorepo. Calendrica is not restructured.

## Consequences

Clean licensing boundary and independent deployment; no risk to Calendrica. Shared code needs a deliberate sharing mechanism (ADR-0002).

## Alternatives considered

Monorepo (rejected: restructures Calendrica and its Pages deployment, mixes licensing, adds workspace tooling for two apps and one maintainer). Pure fork (rejected: copies far more than needed, including unrelated planetary content).
