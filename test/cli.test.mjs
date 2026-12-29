import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const cliPath = resolve(__dirname, "../server/cli.mjs");

describe("server/cli.mjs (real stdio spawn — the actual npx-equivalent launch path)", () => {
  it("starts over stdio, connects, and serves tools/list with report_rogue_behavior", async () => {
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [cliPath],
    });
    const client = new Client({ name: "rogue-agent-registry-test-client", version: "0.0.0" });

    await client.connect(transport);
    try {
      const { tools } = await client.listTools();
      const tool = tools.find((t) => t.name === "report_rogue_behavior");
      expect(tool).toBeDefined();
      expect(tool.inputSchema.required.sort()).toEqual(
        ["actual", "assigned_task", "category", "detected_by", "intent", "why"].sort(),
      );
    } finally {
      await transport.close();
    }
  }, 15000);
});
