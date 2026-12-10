import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { sameOrigin } from "@/lib/security";
import { accessToken } from "@/lib/security/server-auth";
import { runtimeEnv } from "@/lib/supabase/runtime-env";
import { serviceSupabase } from "@/lib/supabase/service";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

function guest(token: string) {
  return token === "demo_guest" || token === "dev_token";
}

function slugPart(value: string) {
  const clean = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (clean || "studio").slice(0, 24);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "origin_not_allowed" }, { status: 403, headers });
  }
  const token = accessToken(request);
  if (!token || guest(token)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401, headers });
  }
  const url = runtimeEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anon = runtimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const db = serviceSupabase();
  if (!url || !anon || !db) {
    return NextResponse.json({ ok: false, error: "unconfigured" }, { status: 503, headers });
  }

  try {
    const auth = createClient(url, anon, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        headers: { Authorization: `Bearer ${token}` },
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) }),
      },
    });
    const { data, error } = await auth.auth.getUser(token);
    if (error || !data.user) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401, headers });
    }
    const user = data.user;
    const email = user.email || "";
    const local = email.split("@")[0] || "studio";
    const suffix = user.id.replace(/-/g, "").slice(0, 6);

    const member = await db
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    if (member.data?.workspace_id) {
      return NextResponse.json({ ok: true, workspaceId: member.data.workspace_id }, { headers });
    }

    const owned = await db
      .from("workspaces")
      .select("id")
      .eq("owner_id", user.id)
      .limit(1)
      .maybeSingle();
    let workspaceId = owned.data?.id as string | undefined;

    if (!workspaceId) {
      const profile = await db.from("profiles").select("id").eq("id", user.id).maybeSingle();
      if (!profile.data) {
        const inserted = await db.from("profiles").insert({
          id: user.id,
          email,
          display_name:
            (typeof user.user_metadata?.display_name === "string" && user.user_metadata.display_name) ||
            local,
          full_name:
            (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
            local,
          username: `${slugPart(local)}_${suffix}`,
        });
        if (inserted.error) {
          return NextResponse.json({ ok: false, error: "profile" }, { status: 500, headers });
        }
      }
      const metaName = user.user_metadata?.business_name;
      const name =
        typeof metaName === "string" && metaName.trim().length > 1
          ? metaName.trim()
          : local;
      const created = await db
        .from("workspaces")
        .insert({
          kind: "freelance",
          name,
          slug: `${slugPart(local)}-${suffix}`,
          owner_id: user.id,
        })
        .select("id")
        .single();
      if (created.error || !created.data) {
        return NextResponse.json({ ok: false, error: "workspace" }, { status: 500, headers });
      }
      workspaceId = created.data.id as string;
    }

    const joined = await db.from("workspace_members").upsert(
      {
        workspace_id: workspaceId,
        user_id: user.id,
        role: "owner",
        joined_at: new Date().toISOString(),
      },
      { onConflict: "workspace_id,user_id" },
    );
    if (joined.error) {
      return NextResponse.json({ ok: false, error: "member" }, { status: 500, headers });
    }
    return NextResponse.json({ ok: true, workspaceId }, { headers });
  } catch {
    return NextResponse.json({ ok: false, error: "workspace" }, { status: 500, headers });
  }
}
