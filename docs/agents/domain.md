# Domain documentation

This is a single-context repository. Engineering skills should use the project's established vocabulary and architectural decisions while exploring or changing the codebase.

## Before exploring

- Read `CONTEXT.md` at the repository root when it exists.
- Read relevant decisions under `docs/adr/` when that directory exists.
- If either location is absent, proceed silently. Domain documents are created lazily when terminology or decisions require them.

## Vocabulary

Use terms as defined in the domain glossary. Do not replace established terms with synonyms. If a required concept is missing, reconsider whether new language is necessary and note genuine gaps for a future documentation discussion.

## Architectural decisions

Surface conflicts with an existing ADR explicitly rather than silently overriding the decision. Name the conflicting ADR and explain why reopening it may be justified.
