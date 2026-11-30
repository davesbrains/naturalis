# ADR-0006 Claims Are First-Class, With Separate Evidence Class and Confidence

## Status

Accepted (2026-11-30, by the owner)

## Context

Associations between plants, festivals, myths and places are contestable, context-dependent and sometimes conflicting ([04](../04-knowledge-architecture.md) §3, [05](../05-evidence-and-provenance.md)).

## Decision

Every contestable statement is a **claim** entity with subject, predicate, object, context, evidence (sources + locators), **evidence class**, **confidence** (recorded separately), alternatives, status and provenance. Entities hold only identity and uncontested facts. Conflicts are represented as alternative claims, never resolved silently.

## Consequences

Honest representation of disagreement and of modern vs historical; more authoring effort per fact (accepted: integrity is the product).

## Alternatives considered

Attributes on entities (rejected: cannot carry context and evidence); a single confidence score (rejected: conflates kind and strength of evidence).
