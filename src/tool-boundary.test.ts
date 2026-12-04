// Boundary checks every tool must pass, run over whatever `tools/list` shows,
// so a new tool is covered without anyone remembering to add a test. A new
// tool fails here until it has a valid-input fixture in one of the lists below.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import type { Principal } from "./engine.ts";
import { createFakeEngine } from "./fake-engine.ts";
import { createServer } from "./server.ts";

/** Tools that act for no learner, each with a valid input. */
const exemptToolInputs: Record<string, Record<string, unknown>> = {
  health: {},
};

/** One valid input per learner tool: valid, so only the principal is missing. */
const learnerToolInputs: Record<string, Record<string, unknown>> = {
  "get-progress": { competencyId: "graph-of-a-function" },
};

async function connect(principal?: Principal) {
  const engine = createFakeEngine();
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer({ engine, principal }).connect(serverSide);
  const client = new Client({ name: "boundary", version: "0.0.0" });
  await client.connect(clientSide);
  return { client, engine };
}

describe("every tool", () => {
  it("is either exempt or a learner tool with a valid-input fixture", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    const names = tools.map((tool) => tool.name).sort();

    expect(names).toEqual(
      [
        ...Object.keys(exemptToolInputs),
        ...Object.keys(learnerToolInputs),
      ].sort(),
    );
  });

  it("advertises a strict input schema when it is a learner tool or takes input", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    const mustBeStrict = tools.filter(
      (tool) =>
        tool.name in learnerToolInputs ||
        Object.keys(tool.inputSchema.properties ?? {}).length > 0,
    );

    for (const tool of mustBeStrict) {
      expect(tool.inputSchema, tool.name).toMatchObject({
        additionalProperties: false,
      });
    }
  });

  it.each(Object.entries(learnerToolInputs))(
    "%s refuses valid input without a principal, and never calls the engine",
    async (name, args) => {
      const { client, engine } = await connect();

      const result = await client.callTool({ name, arguments: args });

      expect(result.isError).toBe(true);
      const [text] = result.content as { type: string; text: string }[];
      expect(JSON.parse(text!.text)).toMatchObject({ code: "no-principal" });
      expect(engine.calls).toEqual([]);
    },
  );

  // A learner tool listed as exempt fails here: it refuses without a
  // principal, or reaches the engine with one.
  it.each(Object.entries(exemptToolInputs))(
    "%s works without a principal, and never calls the engine even with one",
    async (name, args) => {
      const withoutPrincipal = await connect();
      const withPrincipal = await connect({ subjectId: "synthetic-learner" });

      const result = await withoutPrincipal.client.callTool({
        name,
        arguments: args,
      });
      await withPrincipal.client.callTool({ name, arguments: args });

      expect(result.isError).toBeFalsy();
      expect(withoutPrincipal.engine.calls).toEqual([]);
      expect(withPrincipal.engine.calls).toEqual([]);
    },
  );
});
