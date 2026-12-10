"use client";

import { ChevronDown, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

import { useAuth } from "@/components/auth/AuthProvider";
import { PanelShell } from "@/components/panel/panel-shell";
import { PromptInput } from "@/components/ui/ai-chat-input";
import { FilaryOrb } from "@/components/ui/filary-orb";
import { KivoButton } from "@/components/ui/kivo-button";
import { getClients, getWorkProjects } from "@/lib/panel/demo";
import { usePanelDemo } from "@/lib/panel/demo-mode";
import {
  answerQuestion,
  buildWorkspaceContext,
  formatToolResult,
  FREE_AI_LIMIT,
  incrementAiUsage,
  readAiUsage,
  selectToolsForQuestion,
  type WorkspaceSnapshot,
} from "@/lib/panel/intelligence";
import type { McpTool } from "@/lib/panel/mcp/types";
import {
  getInvoices,
  mapLiveInvoices,
} from "@/lib/panel/money-list";
import { mapLiveClients, mapLiveProjects } from "@/lib/panel/live-map";
import {
  mergeDemoClients,
  mergeDemoInvoices,
  mergeDemoProjects,
} from "@/lib/panel/mutations";
import { usePanelLive } from "@/lib/panel/panel-live";
import { usePanelLocale } from "@/lib/panel/panel-locale";
import { getQuotes, mapLiveQuotes } from "@/lib/panel/quotes";
import { useWorkspacePlan } from "@/lib/panel/use-workspace-plan";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
};

type ChatItem = {
  id: string;
  title: string;
  titleIsDefault?: boolean;
  folderId: string | null;
  updatedAt: number;
  messages: ChatMessage[];
};

type ChatFolder = {
  id: string;
  name: string;
};

const STORAGE_KEY = "filary_ai_chats_v1";
const MCP_KEY = "filary_ai_mcp_v2";

type McpLocal = {
  connectionId?: string;
  endpointUrl: string;
  name: string;
  tools: McpTool[];
};

const SUGGESTION_KEYS = [
  "intelligence.sugNext",
  "intelligence.sugOverdue",
  "intelligence.sugCash",
  "intelligence.sugQuotes",
] as const;

function uid(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function readStore(): { chats: ChatItem[]; folders: ChatFolder[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { chats: [], folders: [] };
    const parsed = JSON.parse(raw) as {
      chats?: ChatItem[];
      folders?: ChatFolder[];
    };
    return {
      chats: Array.isArray(parsed.chats) ? parsed.chats : [],
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
    };
  } catch {
    return { chats: [], folders: [] };
  }
}

function writeStore(chats: ChatItem[], folders: ChatFolder[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats, folders }));
  } catch {
    /* ignore quota */
  }
}

export default function PanelIntelligencePage() {
  const { t, lang } = usePanelLocale();
  const { session } = useAuth();
  const { demoEnabled } = usePanelDemo();
  const live = usePanelLive();
  const { isPlus } = useWorkspacePlan();

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [folders, setFolders] = useState<ChatFolder[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [usageCount, setUsageCount] = useState(0);
  const [demoTick, setDemoTick] = useState(0);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [mcpUrl, setMcpUrl] = useState("");
  const [mcpName, setMcpName] = useState("LLM");
  const [mcpAuth, setMcpAuth] = useState("");
  const [mcpTools, setMcpTools] = useState<McpTool[]>([]);
  const [mcpConnectionId, setMcpConnectionId] = useState<string | null>(null);
  const [mcpSaved, setMcpSaved] = useState(false);
  const [mcpBusy, setMcpBusy] = useState(false);
  const [mcpError, setMcpError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const newWrapRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const store = readStore();
    setChats(store.chats);
    setFolders(store.folders);
    setUsageCount(readAiUsage().count);
    try {
      const raw = localStorage.getItem(MCP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as McpLocal;
        if (parsed.endpointUrl) {
          setMcpUrl(parsed.endpointUrl);
          setMcpName(parsed.name || "LLM");
          setMcpTools(Array.isArray(parsed.tools) ? parsed.tools : []);
          setMcpConnectionId(parsed.connectionId || null);
          setMcpSaved(true);
        }
      }
    } catch {
      /* ignore */
    }
    if (session?.accessToken) {
      void fetch("/api/intelligence/mcp", {
        headers: { Authorization: `Bearer ${session.accessToken}` },
        cache: "no-store",
      })
        .then(async (res) => {
          const json = (await res.json().catch(() => null)) as {
            ok?: boolean;
            connections?: Array<{
              id: string;
              name: string;
              endpointUrl: string;
              tools: McpTool[];
            }>;
          } | null;
          const first = json?.connections?.[0];
          if (!first) return;
          setMcpConnectionId(first.id);
          setMcpUrl(first.endpointUrl);
          setMcpName(first.name);
          setMcpTools(first.tools || []);
          setMcpSaved(true);
        })
        .catch(() => undefined);
    }
    setHydrated(true);
    const onStore = () => setDemoTick((n) => n + 1);
    window.addEventListener("kivo:demo-store", onStore);
    const pendingTimers = timers.current;
    return () => {
      window.removeEventListener("kivo:demo-store", onStore);
      pendingTimers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStore(chats, folders);
  }, [chats, folders, hydrated]);

  const snapshot: WorkspaceSnapshot = useMemo(() => {
    void demoTick;
    if (!demoEnabled && live.data) {
      return {
        clients: mapLiveClients(live.data),
        invoices: mapLiveInvoices(live.data),
        projects: mapLiveProjects(live.data),
        quotes: mapLiveQuotes(live.data),
      };
    }
    return {
      clients: mergeDemoClients(getClients(demoEnabled)),
      invoices: mergeDemoInvoices(getInvoices(demoEnabled)),
      projects: mergeDemoProjects(getWorkProjects(demoEnabled)),
      quotes: getQuotes(demoEnabled),
    };
  }, [demoEnabled, live.data, demoTick]);

  const active = chats.find((c) => c.id === activeId) ?? null;
  const blocked = !isPlus && usageCount >= FREE_AI_LIMIT;
  const remaining = Math.max(0, FREE_AI_LIMIT - usageCount);
  const firstName =
    session?.displayName?.trim().split(/\s+/)[0] ||
    session?.email?.split("@")[0] ||
    "";

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.messages.length, pending]);

  function createChat() {
    const id = uid("c");
    const next: ChatItem = {
      id,
      title: t("intelligence.newChat"),
      titleIsDefault: true,
      folderId: null,
      updatedAt: Date.now(),
      messages: [],
    };
    setChats((prev) => [next, ...prev]);
    setActiveId(id);
    setDraft("");
    setMenuId(null);
  }

  function renameChat(id: string) {
    const chat = chats.find((c) => c.id === id);
    if (!chat) return;
    const next = window.prompt(t("intelligence.rename"), chat.title);
    if (!next?.trim()) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, title: next.trim().slice(0, 80), titleIsDefault: false }
          : c,
      ),
    );
    setMenuId(null);
  }

  function deleteChat(id: string) {
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
    setMenuId(null);
  }

  function moveChat(id: string, folderId: string | null) {
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, folderId } : c)),
    );
    setMenuId(null);
  }

  function createFolder() {
    const name = window.prompt(t("intelligence.newFolder"));
    if (!name?.trim()) return;
    setFolders((prev) => [
      ...prev,
      { id: uid("f"), name: name.trim().slice(0, 40) },
    ]);
    setNewOpen(false);
  }

  useEffect(() => {
    if (!newOpen) return;
    function onDoc(e: MouseEvent) {
      if (!newWrapRef.current?.contains(e.target as Node)) setNewOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setNewOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [newOpen]);

  function persistMcpLocal(next: McpLocal | null) {
    try {
      if (!next) localStorage.removeItem(MCP_KEY);
      else localStorage.setItem(MCP_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  async function saveMcp() {
    const url = mcpUrl.trim();
    if (!url) return;
    setMcpBusy(true);
    setMcpError(null);
    const token = session?.accessToken;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      // Prefer persisted workspace connection when auth is available.
      if (token) {
        const createRes = await fetch("/api/intelligence/mcp", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: mcpName.trim() || "LLM",
            endpointUrl: url,
            authHeader: mcpAuth.trim() || undefined,
          }),
        });
        const createJson = (await createRes.json().catch(() => null)) as {
          ok?: boolean;
          error?: string;
          connection?: { id: string };
        } | null;
        if (createRes.status === 402) {
          setMcpError(t("intelligence.connectMcpPlus"));
          setMcpBusy(false);
          return;
        }
        if (createJson?.ok && createJson.connection?.id) {
          setMcpConnectionId(createJson.connection.id);
          const toolsRes = await fetch(
            `/api/intelligence/mcp/${createJson.connection.id}/tools`,
            { method: "POST", headers },
          );
          const toolsJson = (await toolsRes.json().catch(() => null)) as {
            ok?: boolean;
            tools?: McpTool[];
            error?: string;
          } | null;
          if (toolsJson?.ok) {
            const tools = toolsJson.tools || [];
            setMcpTools(tools);
            setMcpSaved(true);
            setMcpAuth("");
            persistMcpLocal({
              connectionId: createJson.connection.id,
              endpointUrl: url,
              name: mcpName.trim() || "LLM",
              tools,
            });
            setMcpBusy(false);
            return;
          }
          setMcpError(toolsJson?.error || t("intelligence.connectMcpError"));
          setMcpBusy(false);
          return;
        }
      }

      // Ephemeral probe (no DB / offline billing).
      const probeRes = await fetch("/api/intelligence/mcp/probe", {
        method: "POST",
        headers,
        body: JSON.stringify({
          action: "list",
          endpointUrl: url,
          authHeader: mcpAuth.trim() || undefined,
        }),
      });
      const probeJson = (await probeRes.json().catch(() => null)) as {
        ok?: boolean;
        tools?: McpTool[];
        error?: string;
      } | null;
      if (probeRes.status === 402) {
        setMcpError(t("intelligence.connectMcpPlus"));
        setMcpBusy(false);
        return;
      }
      if (!probeJson?.ok) {
        setMcpError(probeJson?.error || t("intelligence.connectMcpError"));
        setMcpBusy(false);
        return;
      }
      const tools = probeJson.tools || [];
      setMcpTools(tools);
      setMcpSaved(true);
      persistMcpLocal({
        endpointUrl: url,
        name: mcpName.trim() || "LLM",
        tools,
      });
    } catch {
      setMcpError(t("intelligence.connectMcpError"));
    }
    setMcpBusy(false);
  }

  async function clearMcp() {
    const token = session?.accessToken;
    if (token && mcpConnectionId) {
      void fetch(`/api/intelligence/mcp/${mcpConnectionId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setMcpUrl("");
    setMcpAuth("");
    setMcpTools([]);
    setMcpConnectionId(null);
    setMcpSaved(false);
    setMcpError(null);
    persistMcpLocal(null);
  }

  const send = useCallback(
    (raw?: string) => {
      const text = (raw ?? draft).trim();
      if (!text || pending) return;
      if (!isPlus && readAiUsage().count >= FREE_AI_LIMIT) {
        setUsageCount(readAiUsage().count);
        return;
      }

      const userMsg: ChatMessage = {
        id: uid("m"),
        role: "user",
        text,
        at: Date.now(),
      };
      let chatId = activeId;
      if (!chatId || !chats.some((c) => c.id === chatId)) {
        chatId = uid("c");
        setChats((prev) => [
          {
            id: chatId as string,
            title: text.slice(0, 42),
            folderId: null,
            updatedAt: Date.now(),
            messages: [userMsg],
          },
          ...prev,
        ]);
        setActiveId(chatId);
      } else {
        const targetId = chatId;
        setChats((prev) =>
          prev.map((c) =>
            c.id === targetId
              ? {
                  ...c,
                  title: c.titleIsDefault ? text.slice(0, 42) : c.title,
                  titleIsDefault: false,
                  updatedAt: Date.now(),
                  messages: [...c.messages, userMsg],
                }
              : c,
          ),
        );
      }

      if (!isPlus) setUsageCount(incrementAiUsage().count);
      setDraft("");
      setPending(true);

      const targetId = chatId;
      const timer = window.setTimeout(() => {
        void (async () => {
          let textOut = answerQuestion(text, snapshot, lang);
          try {
            const headers: Record<string, string> = {
              "Content-Type": "application/json",
            };
            if (session?.accessToken) {
              headers.Authorization = `Bearer ${session.accessToken}`;
            }
            const chatRes = await fetch("/api/intelligence/chat", {
              method: "POST",
              headers,
              body: JSON.stringify({
                message: text,
                context: buildWorkspaceContext(snapshot),
                lang,
              }),
            });
            const chatJson = (await chatRes.json().catch(() => null)) as {
              ok?: boolean;
              text?: string;
            } | null;
            if (chatJson?.ok && chatJson.text?.trim()) {
              textOut = chatJson.text.trim();
            }
          } catch {
            /* keep local workspace answer */
          }

          const matched = selectToolsForQuestion(text, mcpTools);
          if (matched[0] && mcpUrl.trim()) {
            try {
              const headers: Record<string, string> = {
                "Content-Type": "application/json",
              };
              if (session?.accessToken) {
                headers.Authorization = `Bearer ${session.accessToken}`;
              }
              let content: unknown = null;
              if (mcpConnectionId && session?.accessToken) {
                const res = await fetch(
                  `/api/intelligence/mcp/${mcpConnectionId}/call`,
                  {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ name: matched[0].name, arguments: {} }),
                  },
                );
                const json = (await res.json().catch(() => null)) as {
                  ok?: boolean;
                  content?: unknown;
                } | null;
                if (json?.ok) content = json.content;
              } else {
                const res = await fetch("/api/intelligence/mcp/probe", {
                  method: "POST",
                  headers,
                  body: JSON.stringify({
                    action: "call",
                    endpointUrl: mcpUrl.trim(),
                    name: matched[0].name,
                    arguments: {},
                  }),
                });
                const json = (await res.json().catch(() => null)) as {
                  ok?: boolean;
                  content?: unknown;
                } | null;
                if (json?.ok) content = json.content;
              }
              if (content != null) {
                textOut = `${textOut}\n\n${formatToolResult(matched[0].name, content, lang)}`;
              }
            } catch {
              /* keep workspace answer */
            }
          }
          const reply: ChatMessage = {
            id: uid("m"),
            role: "assistant",
            text: textOut,
            at: Date.now(),
          };
          setChats((prev) =>
            prev.map((c) =>
              c.id === targetId
                ? {
                    ...c,
                    updatedAt: Date.now(),
                    messages: [...c.messages, reply],
                  }
                : c,
            ),
          );
          setPending(false);
        })();
      }, 450);
      timers.current.push(timer);
    },
    [
      activeId,
      chats,
      draft,
      isPlus,
      lang,
      mcpConnectionId,
      mcpTools,
      mcpUrl,
      pending,
      session?.accessToken,
      snapshot,
    ],
  );

  const messages = active?.messages ?? [];
  const isPrechat = !active || messages.length === 0;
  const unfiled = chats.filter((c) => !c.folderId);

  const chatLabels = {
    rename: t("intelligence.rename"),
    delete: t("intelligence.delete"),
    moveTo: t("intelligence.moveTo"),
    noFolder: t("intelligence.noFolder"),
  };

  const historySecondary = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex flex-col gap-2">
        <div className="relative" ref={newWrapRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={newOpen}
            onClick={() => setNewOpen((v) => !v)}
            className="inline-flex h-8 w-full items-center justify-between gap-1.5 rounded-full bg-[var(--panel-hover)] px-3 text-[12.5px] font-kraftig text-[var(--panel-text)] transition-colors hover:opacity-90"
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              {t("nav.new")}
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[var(--panel-text-muted)] transition-transform",
                newOpen && "rotate-180",
              )}
              strokeWidth={2}
            />
          </button>
          {newOpen ? (
            <div
              role="menu"
              className="absolute top-[calc(100%+6px)] left-0 z-30 w-full min-w-[200px] overflow-hidden rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-bg)] p-1 shadow-[var(--panel-menu-shadow)]"
            >
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
                onClick={() => {
                  createChat();
                  setNewOpen(false);
                }}
              >
                {t("intelligence.newChat")}
              </button>
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center rounded-[9px] px-2.5 py-2 text-left text-[13px] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
                onClick={createFolder}
              >
                {t("intelligence.newFolder")}
              </button>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => {
            setMcpOpen(true);
            setMcpSaved(false);
          }}
          className="inline-flex h-8 w-full items-center justify-center rounded-[10px] px-3 text-[12.5px] font-kraftig text-[var(--panel-text-muted)] transition-colors hover:bg-[var(--panel-hover)] hover:text-[var(--panel-text)]"
        >
          {t("intelligence.connectMcp")}
        </button>
      </div>

      <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-0.5 pb-2">
        {folders.length > 0 ? (
          <div className="mb-3 space-y-2">
            <p className="px-1.5 text-[11px] font-kraftig tracking-[0.04em] text-[var(--panel-text-muted)] uppercase">
              {t("intelligence.folders")}
            </p>
            {folders.map((folder) => {
              const items = chats.filter((c) => c.folderId === folder.id);
              return (
                <div key={folder.id}>
                  <p className="px-2.5 py-1 text-[11.5px] font-kraftig text-[var(--panel-text-muted)]">
                    {folder.name}
                  </p>
                  <ul className="space-y-0.5">
                    {items.map((chat) => (
                      <ChatRow
                        key={chat.id}
                        chat={chat}
                        active={activeId === chat.id}
                        menuOpen={menuId === chat.id}
                        folders={folders}
                        onSelect={() => {
                          setActiveId(chat.id);
                          setMenuId(null);
                        }}
                        onMenu={() =>
                          setMenuId((id) => (id === chat.id ? null : chat.id))
                        }
                        onCloseMenu={() => setMenuId(null)}
                        onRename={() => renameChat(chat.id)}
                        onDelete={() => deleteChat(chat.id)}
                        onMove={(fid) => moveChat(chat.id, fid)}
                        labels={chatLabels}
                      />
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : null}

        {chats.length === 0 ? (
          <p className="px-2.5 py-6 text-center text-[12.5px] leading-5 text-[var(--panel-text-muted)]">
            {t("intelligence.emptyChats")}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {unfiled.map((chat) => (
              <ChatRow
                key={chat.id}
                chat={chat}
                active={activeId === chat.id}
                menuOpen={menuId === chat.id}
                folders={folders}
                onSelect={() => {
                  setActiveId(chat.id);
                  setMenuId(null);
                }}
                onMenu={() =>
                  setMenuId((id) => (id === chat.id ? null : chat.id))
                }
                onCloseMenu={() => setMenuId(null)}
                onRename={() => renameChat(chat.id)}
                onDelete={() => deleteChat(chat.id)}
                onMove={(fid) => moveChat(chat.id, fid)}
                labels={chatLabels}
              />
            ))}
          </ul>
        )}
      </div>

      <p className="border-t border-[var(--panel-border)]/70 px-1 pt-2.5 text-[11.5px] leading-4 text-[var(--panel-text-muted)]">
        {isPlus
          ? t("intelligence.usagePlus")
          : t("intelligence.usageLeft", {
              n: remaining,
              total: FREE_AI_LIMIT,
            })}
      </p>
    </div>
  );

  return (
    <PanelShell
      title={t("nav.ai")}
      wide
      hideTitle
      flush
      secondary={historySecondary}
    >
      <section className="flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          className="scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto"
        >
          {isPrechat ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <FilaryOrb
                mood={active ? "listening" : "curious"}
                size={52}
                tone="brand"
              />
              <p className="mt-5 font-kraftig text-[22px] tracking-[-0.03em] text-[var(--panel-text)]">
                {t("intelligence.greeting", {
                  name: firstName ? ` ${firstName}` : "",
                })}
              </p>
              <p className="mt-2 max-w-[360px] text-[14px] leading-6 text-[var(--panel-text-muted)]">
                {t("intelligence.greetingHint")}
              </p>
              <div className="mt-5 flex max-w-[480px] flex-wrap justify-center gap-2">
                {SUGGESTION_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    disabled={blocked}
                    onClick={() => send(t(key))}
                    className="rounded-full bg-[var(--panel-card)] px-3.5 py-2 text-[12.5px] text-[var(--panel-text)] transition-colors hover:bg-[var(--panel-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMcpOpen(true);
                  setMcpSaved(false);
                }}
                className="mt-6 inline-flex h-9 items-center rounded-full border border-[var(--panel-border)] px-4 text-[12.5px] font-kraftig text-[var(--panel-text)] transition-colors hover:bg-[var(--panel-hover)]"
              >
                {t("intelligence.prechatMcp")}
              </button>
            </div>
          ) : (
            <ul className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-5 py-8">
              {messages.map((m) => (
                <li
                  key={m.id}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[min(560px,92%)] rounded-[16px] px-4 py-3 text-[14px] leading-6 whitespace-pre-line",
                      m.role === "user"
                        ? "bg-[var(--panel-card)] text-[var(--panel-text)]"
                        : "text-[var(--panel-text)]",
                    )}
                  >
                    {m.role === "assistant" ? (
                      <div className="mb-2">
                        <FilaryOrb mood="attentive" size={20} tone="brand" />
                      </div>
                    ) : null}
                    {m.text}
                  </div>
                </li>
              ))}
              {pending ? (
                <li className="flex justify-start">
                  <div className="rounded-[16px] px-4 py-3 text-[13px] text-[var(--panel-text-muted)]">
                    {t("intelligence.thinking")}
                  </div>
                </li>
              ) : null}
            </ul>
          )}
        </div>

        <div className="shrink-0 px-4 py-4">
          {blocked ? (
            <div className="mx-auto mb-3 max-w-[720px] rounded-[12px] bg-[var(--panel-card)] px-3.5 py-3 text-[13px] leading-5">
              <p className="font-kraftig text-[var(--panel-text)]">
                {t("intelligence.limitTitle", { total: FREE_AI_LIMIT })}
              </p>
              <p className="mt-0.5 text-[var(--panel-text-muted)]">
                {t("intelligence.limitBody", { total: FREE_AI_LIMIT })}{" "}
                <Link href="/pricing" className="link-accent">
                  {t("intelligence.upgrade")}
                </Link>
              </p>
            </div>
          ) : null}
          <div
            className="mx-auto flex w-full max-w-[720px] justify-center"
            style={
              {
                "--ai-card": "var(--panel-card)",
                "--ai-card-foreground": "var(--panel-text)",
                "--ai-muted": "var(--panel-hover)",
                "--ai-muted-foreground": "var(--panel-text-muted)",
                "--ai-border": "transparent",
                "--ai-primary": "var(--panel-inverse, #000000)",
                "--ai-primary-foreground": "var(--panel-bg)",
                "--ai-accent": "var(--panel-hover)",
                "--ai-accent-foreground": "var(--panel-text)",
                "--ai-ring": "transparent",
                "--bg-0": "var(--panel-bg)",
                "--text-100": "var(--panel-text)",
                pointerEvents: blocked || pending ? "none" : undefined,
                opacity: blocked || pending ? 0.55 : 1,
              } as CSSProperties
            }
          >
            <PromptInput
              wide
              softBorder
              disableVoice
              models={["Auto"]}
              connectModelsLabel={t("intelligence.connectModels")}
              onConnectModels={() => {
                setMcpOpen(true);
                setMcpSaved(false);
              }}
              className="mx-auto"
              placeholder={t("intelligence.placeholder")}
              onSubmit={(message, meta) => {
                const names = meta.attachments.map((f) => f.name).filter(Boolean);
                const withFiles =
                  names.length > 0
                    ? `${message.trim()}${message.trim() ? "\n\n" : ""}[${names.join(", ")}]`
                    : message;
                send(withFiles);
              }}
            />
          </div>
        </div>
      </section>

      {mcpOpen ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/30 p-4"
          onClick={() => setMcpOpen(false)}
        >
          <div
            className="w-full max-w-[420px] rounded-[16px] bg-[var(--panel-bg)] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-kraftig text-[16px] tracking-[-0.02em] text-[var(--panel-text)]">
                  {t("intelligence.connectMcpTitle")}
                </h2>
                <p className="mt-1.5 text-[13px] leading-5 text-[var(--panel-text-muted)]">
                  {t("intelligence.connectMcpBody")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMcpOpen(false)}
                className="rounded-full p-1.5 text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mt-4 block text-[12px] text-[var(--panel-text-muted)]">
              {t("intelligence.connectMcpName")}
              <input
                className="mt-1.5 h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[13px] text-[var(--panel-text)] outline-none focus-visible:border-[var(--panel-accent)]"
                value={mcpName}
                onChange={(e) => setMcpName(e.target.value)}
              />
            </label>
            <input
              className="mt-3 h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[13px] text-[var(--panel-text)] outline-none focus-visible:border-[var(--panel-accent)]"
              value={mcpUrl}
              onChange={(e) => {
                setMcpUrl(e.target.value);
                setMcpSaved(false);
                setMcpError(null);
              }}
              placeholder={t("intelligence.connectMcpPlaceholder")}
            />
            <label className="mt-3 block text-[12px] text-[var(--panel-text-muted)]">
              {t("intelligence.connectMcpAuth")}
              <input
                className="mt-1.5 h-10 w-full rounded-[12px] border border-[var(--panel-border)] bg-[var(--panel-card)] px-3 text-[13px] text-[var(--panel-text)] outline-none focus-visible:border-[var(--panel-accent)]"
                value={mcpAuth}
                onChange={(e) => setMcpAuth(e.target.value)}
                placeholder="Bearer …"
                autoComplete="off"
              />
              <span className="mt-1 block text-[11px]">
                {t("intelligence.connectMcpAuthHint")}
              </span>
            </label>
            {mcpSaved ? (
              <p className="mt-2 text-[12px] text-[var(--panel-growth)]">
                {t("intelligence.connectMcpSaved")}
                {mcpTools.length
                  ? ` · ${t("intelligence.connectMcpTools", { n: mcpTools.length })}`
                  : ""}
              </p>
            ) : null}
            {mcpError ? (
              <p className="mt-2 text-[12px] text-[var(--panel-danger)]">{mcpError}</p>
            ) : null}
            {mcpTools.length > 0 ? (
              <ul className="mt-3 max-h-32 space-y-1 overflow-y-auto text-[12px] text-[var(--panel-text-muted)]">
                {mcpTools.slice(0, 12).map((tool) => (
                  <li key={tool.name} className="truncate">
                    <span className="font-kraftig text-[var(--panel-text)]">
                      {tool.name}
                    </span>
                    {tool.description ? ` — ${tool.description}` : ""}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-4 flex justify-end gap-2">
              <KivoButton
                type="button"
                variant="secondary"
                compact
                onClick={() => void clearMcp()}
              >
                {t("intelligence.connectMcpClear")}
              </KivoButton>
              <KivoButton
                type="button"
                compact
                disabled={mcpBusy || !mcpUrl.trim()}
                onClick={() => void saveMcp()}
              >
                {mcpBusy ? "…" : t("intelligence.connectMcpSave")}
              </KivoButton>
            </div>
          </div>
        </div>
      ) : null}
    </PanelShell>
  );
}

function ChatRow({
  chat,
  active,
  menuOpen,
  folders,
  onSelect,
  onMenu,
  onCloseMenu,
  onRename,
  onDelete,
  onMove,
  labels,
}: {
  chat: ChatItem;
  active: boolean;
  menuOpen: boolean;
  folders: ChatFolder[];
  onSelect: () => void;
  onMenu: () => void;
  onCloseMenu: () => void;
  onRename: () => void;
  onDelete: () => void;
  onMove: (folderId: string | null) => void;
  labels: {
    rename: string;
    delete: string;
    moveTo: string;
    noFolder: string;
  };
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const placeMenu = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 176;
    const gap = 4;
    const left = Math.min(
      Math.max(8, rect.right - width),
      window.innerWidth - width - 8,
    );
    const estimatedHeight = 160;
    const openUp = rect.bottom + gap + estimatedHeight > window.innerHeight - 8;
    const top = openUp
      ? Math.max(8, rect.top - estimatedHeight - gap)
      : rect.bottom + gap;
    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) {
      setPos(null);
      return;
    }
    placeMenu();
  }, [menuOpen, placeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onCloseMenu();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMenu();
    };
    const onReposition = () => placeMenu();
    // capture so it wins over other handlers
    window.addEventListener("mousedown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("mousedown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [menuOpen, onCloseMenu, placeMenu]);

  return (
    <li className="relative">
      <div
        className={cn(
          "group flex items-center gap-0.5 rounded-[10px]",
          active || menuOpen
            ? "bg-[var(--panel-hover)]"
            : "hover:bg-[var(--panel-hover)]",
        )}
      >
        <button
          type="button"
          onClick={onSelect}
          className={cn(
            "min-w-0 flex-1 truncate px-2.5 py-2 text-left text-[13px]",
            active || menuOpen
              ? "text-[var(--panel-text)]"
              : "text-[var(--panel-text-muted)] group-hover:text-[var(--panel-text)]",
          )}
        >
          {chat.title}
        </button>
        <button
          ref={triggerRef}
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onMenu();
          }}
          className={cn(
            "mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-[var(--panel-text-muted)] transition-opacity hover:bg-[var(--panel-bg)] hover:text-[var(--panel-text)]",
            menuOpen
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
          )}
          aria-label="More"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
      {menuOpen && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              className="panel-pop fixed z-[300] w-44 overflow-hidden rounded-[12px] border border-[var(--panel-border)] py-1 shadow-[var(--panel-menu-shadow)]"
              style={{ top: pos.top, left: pos.left }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={onRename}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12.5px] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {labels.rename}
              </button>
              {folders.length > 0 ? (
                <>
                  <p className="px-3 pt-2 pb-1 text-[10px] font-kraftig tracking-[0.06em] text-[var(--panel-text-muted)] uppercase">
                    {labels.moveTo}
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => onMove(null)}
                    className="w-full px-3 py-1.5 text-left text-[12.5px] text-[var(--panel-text-muted)] hover:bg-[var(--panel-hover)]"
                  >
                    {labels.noFolder}
                  </button>
                  {folders.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      role="menuitem"
                      onClick={() => onMove(f.id)}
                      className="w-full px-3 py-1.5 text-left text-[12.5px] text-[var(--panel-text)] hover:bg-[var(--panel-hover)]"
                    >
                      {f.name}
                    </button>
                  ))}
                </>
              ) : null}
              <button
                type="button"
                role="menuitem"
                onClick={onDelete}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12.5px] text-[var(--panel-danger)] hover:bg-[var(--panel-hover)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {labels.delete}
              </button>
            </div>,
            document.body,
          )
        : null}
    </li>
  );
}
