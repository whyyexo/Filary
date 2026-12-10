/**
 * MCP connection CRUD — proprietary; omitted from portfolio source.
 * Types remain for UI shape. See SOURCE_AVAILABLE.md.
 */
import type { McpConnectionPublic, McpTool } from "@/lib/panel/mcp/types";

export async function listMcpConnections(
  _workspaceId: string,
): Promise<McpConnectionPublic[]> {
  return [];
}

export async function getMcpConnection(
  _workspaceId: string,
  _id: string,
): Promise<(McpConnectionPublic & { authHeader?: string | null }) | null> {
  return null;
}

export async function createMcpConnection(_input: {
  workspaceId: string;
  name: string;
  url: string;
  bearerToken?: string | null;
}): Promise<{ id: string } | { error: string }> {
  return { error: "proprietary_omitted" };
}

export async function updateMcpConnectionStatus(_input: {
  workspaceId: string;
  id: string;
  status: string;
}): Promise<{ ok: true } | { error: string }> {
  return { error: "proprietary_omitted" };
}

export async function deleteMcpConnection(_workspaceId: string, _id: string) {
  return { error: "proprietary_omitted" as string };
}

export type { McpTool };
