# Glossary

Terms as this repository uses them. Their rules live in the 2026-10-28 entries of `docs/architecture/decisions.md`; this file defines the words and points there.

**Learning engine**: the component that owns every learning decision: competency state, evidence interpretation, next actions. It is `learn-it`, reached here through the injected `LearningEngine` interface, a local placeholder until `@learn-it/contracts` is pinned (milestone in `docs/architecture/dependencies.md`). Rules: the decision on the injected engine and principal.

**Trusted host**: the process that creates the MCP server and authenticates whoever is using it; it supplies the principal. Rules: the decision on the injected engine and principal.

**Principal**: the subject the trusted host authenticated, bound to a server when the host creates it; every learner tool acts for it. Avoid "learner ID" for it: a learner ID is what a tool call would name, and the principal is never named by a call. Rules: the decision on the injected engine and principal, and "Tool input".

**Learner tool**: a tool that acts for the principal. A tool is a learner tool unless `src/tool-boundary.test.ts` lists it as exempt.

**Tool error code**: a word of the public error vocabulary in the `{ code, message }` errors the adapter writes, such as `no-principal`. SDK input-validation errors carry none. The vocabulary and its rules: "Tool errors".
