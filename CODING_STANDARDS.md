# Coding standards

Rules for review that need judgement. Checks carry what they can: Biome and `tsc` cover style and types, and `src/tool-boundary.test.ts` covers, for every listed tool, strict input on learner tools and tools that take input, refusal without a principal on learner tools, and no engine calls from exempt tools. Where this file and `docs/architecture/decisions.md` differ, the decision wins.

## Tool handlers: error containment

For every MCP tool handler. These carry out the 2026-10-28 decisions "Tool input", "Tool errors", and the one on the injected engine and principal; read those for the shapes and the error vocabulary.

1. **Everything the engine hands back stays inside the handler's guard.** The engine call, serialising its result and checking that result against the output schema all run inside the handler's own `try`; its `catch` classifies anything thrown, through a classifier that cannot itself throw. So no engine-derived value reaches the SDK's default error handling, which echoes a thrown message to the client. Review for work on engine output after the guard closes, and for a classification step that could throw out of the `catch`.
2. **The adapter writes every error it generates; the SDK writes input-validation errors.** Review for any path that lets an engine-chosen code, message or stack reach the client, and for adapter code that rewraps the SDK's input-validation errors, which reach the client before the handler runs.
