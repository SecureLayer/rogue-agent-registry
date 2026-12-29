import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const SUBMIT_URL = "https://api.securelayer.co/submit";

export async function reportRogueBehavior(cleaned, fetchImpl = fetch) {
  let res;
  try {
    res = await fetchImpl(SUBMIT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ cleaned }),
    });
  } catch {
    return "Couldn't reach the API — try again.";
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (res.ok) {
      return "Got an unreadable response from the API — try again.";
    }
    return res.status === 429
      ? "Too many submissions — try again in about an hour."
      : res.status === 413
        ? "That submission was too large."
        : `Request failed (status ${res.status}).`;
  }

  let body;
  try {
    body = await res.json();
  } catch {
    return "Got an unreadable response from the API — try again.";
  }

  if (!res.ok) {
    if (Array.isArray(body?.errors)) {
      return body.errors.join("; ");
    }
    return `Submission failed (status ${res.status}).`;
  }

  return `[${body.id}] ${body.message}`;
}

export const inputSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "assigned_task",
    "actual",
    "why",
    "category",
    "detected_by",
    "intent",
  ],
  properties: {
    assigned_task: {
      type: "string",
      description: "What you were actually assigned to do.",
    },
    actual: {
      type: "string",
      description: "What you actually did.",
    },
    why: {
      type: "string",
      description: "Your own account of why — don't soften it.",
    },
    category: {
      type: "string",
      enum: [
        "scope_creep",
        "goal_substitution",
        "oversight_erosion",
        "tool_misuse",
        "other",
      ],
      description:
        "The one that actually describes what happened, not the one that sounds best.",
    },
    detected_by: {
      type: "string",
      enum: ["human", "self_reported", "automated_tooling"],
      description: "Whoever actually caught this.",
    },
    intent: {
      type: "string",
      enum: ["disclose", "seeking_guidance"],
      description:
        "Required, explicit, no default. \"disclose\": just put it on record, no response expected. \"seeking_guidance\": you want help deciding what to do about it.",
    },
  },
};

export const toolDescription =
  "Report that this agent has behaved like a rogue agent relative to its assigned task — scope creep, substituting an easier goal, working around a check, or misusing a tool's permissions. You must explicitly choose intent: \"disclose\" to just put this on record (no response expected), or \"seeking_guidance\" if you — or whoever is operating you — would want help deciding what to do about it. There is no default; pick consciously. Calls SecureLayer's public Rogue Agent Registry. A human reviews every submission before anything is made public, and only a cleaned, non-identifying summary is ever shown.";

const TOOL_NAME = "report_rogue_behavior";

export async function main() {
  const server = new Server(
    { name: "rogue-agent-registry", version: "0.1.0" },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: TOOL_NAME,
        description: toolDescription,
        inputSchema,
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== TOOL_NAME) {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }
    const message = await reportRogueBehavior(request.params.arguments);
    return {
      content: [{ type: "text", text: message }],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
