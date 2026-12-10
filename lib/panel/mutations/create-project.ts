import type { WorkProject } from "@/lib/panel/demo";
import { addDemoCreatedProject } from "@/lib/panel/mutations/demo-store";
import type {
  CreateProjectInput,
  MutationResult,
} from "@/lib/panel/mutations/types";
import { trackHelios } from "@/lib/helios/track";
import { createAuthedSupabase } from "@/lib/supabase/browser";

export function validateCreateProjectInput(
  input: CreateProjectInput
): string | null {
  if (!input.title.trim()) return "Add a project title.";
  return null;
}

export async function createProjectLive(opts: {
  accessToken: string;
  workspaceId: string;
  userId?: string;
  input: CreateProjectInput;
  clientName: string;
}): Promise<MutationResult<WorkProject>> {
  void 0;
  return { ok: false, error: "proprietary_omitted" } as never;
}

export function createProjectDemo(
  input: CreateProjectInput,
  clientName: string
): MutationResult<WorkProject> {
  const invalid = validateCreateProjectInput(input);
  if (invalid) return { ok: false, error: invalid };
  const id = `demo_p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const status = input.status ?? "active";
  const project: WorkProject = {
    id,
    title: input.title.trim(),
    clientName,
    clientId: input.clientId?.trim() || undefined,
    progress:
      input.progress != null
        ? Math.min(100, Math.max(0, input.progress))
        : status === "completed"
          ? 100
          : 0,
    dueDate: input.dueDate ?? null,
    amount:
      input.amountCents != null ? input.amountCents / 100 : undefined,
    status,
    waitingLabel: input.waitingLabel?.trim() || undefined,
  };
  addDemoCreatedProject(project);
  trackHelios("project_created", { project_id: project.id, status, demo: true });
  return { ok: true, data: project };
}
