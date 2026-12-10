export type McpTool = {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
};

export type McpConnectionPublic = {
  id: string;
  name: string;
  endpointUrl: string;
  authKind: "none" | "header" | "oauth";
  status: "pending" | "connected" | "error" | "disabled";
  tools: McpTool[];
  lastError: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};

export type McpCallResult = {
  ok: boolean;
  content?: unknown;
  error?: string;
};
