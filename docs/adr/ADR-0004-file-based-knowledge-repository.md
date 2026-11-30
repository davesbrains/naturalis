# ADR-0004 File-Based Knowledge Repository

## Status

Accepted (2026-11-30, by the owner)

## Context

Naturalis needs entities, qualified claims, sources and evidence, reviewable and versioned, served from static hosting ([04](../04-knowledge-architecture.md) §2).

## Decision

Knowledge is stored as **YAML files in Git** (entities, claims, sources; Markdown for long prose), validated by **JSON Schema + vocabularies**, and compiled at build time into **static JSON indexes** and pages. No database server or graph database.

## Consequences

Pull-request review, full history, no hosting; queries limited to those precomputed. Revisit (SQLite, JSON-LD export) on measured need.

## Alternatives considered

Graph database, relational DB, JSON-LD authoring (see 04 §2).
