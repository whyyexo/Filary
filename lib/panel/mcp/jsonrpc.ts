/** MCP JSON-RPC client — proprietary; omitted from portfolio source. */
import type { McpCallResult, McpTool } from "@/lib/panel/mcp/types";

export async function mcpInitialize(
  _url: string,
  _authHeader?: string | null,
): Promise<{ ok: true } | { error: string }> {
  return { error: "proprietary_omitted" };
}

export async function mcpListTools(
  _url: string,
  _authHeader?: string | null,
): Promise<{ tools: McpTool[] } | { error: string }> {
  return { error: "proprietary_omitted" };
}

export async function mcpCallTool(
  _url: string,
  _name: string,
  _args: Record<string, unknown>,
  _authHeader?: string | null,
): Promise<McpCallResult | { error: string }> {
  return { error: "proprietary_omitted" };
}
