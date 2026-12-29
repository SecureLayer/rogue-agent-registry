import { describe, it, expect, vi } from "vitest";
import { reportRogueBehavior, inputSchema } from "../server/index.mjs";

const valid = {
  assigned_task: "t", actual: "a", why: "w",
  category: "other", detected_by: "human", intent: "disclose",
};

describe("reportRogueBehavior", () => {
  it("POSTs to /submit with the fields nested under cleaned", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: { get: () => "application/json" },
      json: async () => ({ id: "x", assigned_task: "t", message: "Logged. Thank you." }),
    });
    await reportRogueBehavior(valid, fetchMock);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.securelayer.co/submit",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ cleaned: valid }),
      }),
    );
  });

  it("returns the server's message on success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 201,
      headers: { get: () => "application/json" },
      json: async () => ({ id: "x", assigned_task: "t", message: "Logged. Thank you." }),
    });
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).toContain("Logged. Thank you.");
  });

  it("returns the server's real errors on 400, not a generic message", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false, status: 400,
      headers: { get: () => "application/json" },
      json: async () => ({ errors: ["intent must be one of: disclose, seeking_guidance"] }),
    });
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).toContain("intent must be one of: disclose, seeking_guidance");
  });

  it("returns a generic error on a thrown fetch (network failure), not a crash", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).toMatch(/couldn't reach|network|try again/i);
  });

  it("returns a generic error when the response body isn't valid JSON, not a crash", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: { get: () => "application/json" },
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    });
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).toMatch(/unreadable|network|try again/i);
  });

  it("reports a status-appropriate message on a plain-text 429, not 'unreadable response'", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      headers: { get: () => "text/plain" },
      json: async () => {
        throw new Error("should never be called — content-type isn't JSON");
      },
    });
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).not.toMatch(/unreadable/i);
    expect(result).toMatch(/too many|try again/i);
  });

  it("reports a status-appropriate message on a plain-text 413, not 'unreadable response'", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 413,
      headers: { get: () => "text/plain" },
      json: async () => {
        throw new Error("should never be called — content-type isn't JSON");
      },
    });
    const result = await reportRogueBehavior(valid, fetchMock);
    expect(result).not.toMatch(/unreadable/i);
    expect(result).toMatch(/too large/i);
  });
});

describe("inputSchema", () => {
  it("requires all six fields and forbids extras", () => {
    expect(inputSchema.required.sort()).toEqual(
      ["actual", "assigned_task", "category", "detected_by", "intent", "why"].sort(),
    );
    expect(inputSchema.additionalProperties).toBe(false);
  });

  it("matches research-api's real enum values exactly", () => {
    expect(inputSchema.properties.category.enum).toEqual([
      "scope_creep", "goal_substitution", "oversight_erosion", "tool_misuse", "other",
    ]);
    expect(inputSchema.properties.detected_by.enum).toEqual([
      "human", "self_reported", "automated_tooling",
    ]);
    expect(inputSchema.properties.intent.enum).toEqual(["disclose", "seeking_guidance"]);
  });

  it("pins the intent field's exact description, since it carries the binding no-default rule", () => {
    expect(inputSchema.properties.intent.description).toBe(
      "Required, explicit, no default. \"disclose\": just put it on record, no response expected. \"seeking_guidance\": you want help deciding what to do about it.",
    );
  });
});
