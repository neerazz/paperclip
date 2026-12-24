import { describe, expect, it, vi } from "vitest";
import { createPluginToolRegistry, PLUGIN_TOOL_RPC_TIMEOUT_MS } from "../services/plugin-tool-registry.js";
import { timeoutMs } from "../services/tool-gateway.js";

describe("plugin tool timeouts", () => {
  it("gives plugin tools longer than the generic gateway default, and keeps that default elsewhere", () => {
    expect(timeoutMs(undefined, { providerType: "paperclip_plugin" })).toBeGreaterThan(PLUGIN_TOOL_RPC_TIMEOUT_MS);
    expect(timeoutMs(undefined, { providerType: "mcp_remote_http" })).toBe(10_000);
    expect(timeoutMs(5_000, { providerType: "paperclip_plugin" })).toBe(5_000);
  });

  it("passes the plugin tool budget to the worker", async () => {
    const call = vi.fn().mockResolvedValue({ content: "ok" });
    const registry = createPluginToolRegistry({ isRunning: () => true, call } as never);
    registry.registerPlugin("acme.memory", {
      tools: [{ name: "recall", displayName: "Recall", description: "Recall", parametersSchema: { type: "object" } }],
    } as never, "db-id");
    await registry.executeTool("acme.memory:recall", {}, { agentId: "a", runId: "r", companyId: "c", projectId: "" });
    expect(call).toHaveBeenCalledWith("db-id", "executeTool", expect.anything(), PLUGIN_TOOL_RPC_TIMEOUT_MS);
  });
});
