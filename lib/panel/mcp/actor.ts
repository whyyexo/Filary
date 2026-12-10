/**
 * MCP / Intelligence actor resolution — proprietary membership checks omitted.
 * See SOURCE_AVAILABLE.md.
 */
export type McpActor = {
  userId: string;
  workspaceId: string;
  email?: string;
};

export async function mcpActor(_request: Request): Promise<McpActor | null> {
  return null;
}

export async function workspaceIsPlus(_workspaceId: string): Promise<boolean> {
  return false;
}
