"use client";

import {
  ChevronDown,
  Command,
  Folder,
  Globe,
  MessageSquare,
  Mic,
  PanelLeft,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type DemoSource = {
  id: string;
  title: string;
  domain: string;
  snippet: string;
};

export type DemoBoard = {
  label: string;
  rows: {
    title: string;
    detail: string;
    value: string;
    tone?: "due" | "ok" | "wait";
  }[];
};

export type DemoCase = {
  id: string;
  keyword: string;
  userPrompt: string;
  thinkingLabel: string;
  thoughtForLabel: (seconds: number) => string;
  reasoningSteps: string[];
  searchQueries: string[];
  sources: DemoSource[];
  answer: string;
  citations: number[];
  board?: DemoBoard;
};

type Phase =
  | "typing"
  | "sent"
  | "thinking"
  | "searching"
  | "reasoning"
  | "answering"
  | "done";

/** Real-feel pacing: human typing + ChatGPT-like token stream. */
const TIMING = {
  typeBase: 32,
  typeSpace: 48,
  typeJitter: 28,
  afterType: 420,
  beforeThink: 380,
  beforeSearch: 520,
  perQuery: 480,
  beforeSteps: 260,
  perStep: 420,
  beforeAnswer: 280,
  streamCharsMin: 2,
  streamCharsMax: 5,
  streamGap: 16,
  holdDone: 5200,
} as const;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function ShimmerText({
  children,
  active,
  className,
}: {
  children: ReactNode;
  active: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block bg-clip-text font-medium",
        active ? "ai-ink-shimmer text-transparent" : "text-[#6F6C66]",
        className
      )}
    >
      {children}
    </span>
  );
}

function ThinkingBlock({
  open,
  onToggle,
  thinking,
  label,
  steps,
  visibleSteps,
  searchActive,
  searchQueries,
  searchedCount,
  searchLabel,
  searchedLabel,
}: {
  open: boolean;
  onToggle: () => void;
  thinking: boolean;
  label: string;
  steps: string[];
  visibleSteps: number;
  searchActive: boolean;
  searchQueries: string[];
  searchedCount: number;
  searchLabel: string;
  searchedLabel: string;
}) {
  return (
    <div className="mb-3 select-none">
      <button
        type="button"
        onClick={onToggle}
        className="group inline-flex items-center gap-1.5 rounded-lg py-1 pr-1.5 text-left transition-colors hover:bg-[#F1EFEB]"
        aria-expanded={open}
      >
        <Sparkles
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            thinking ? "text-[#8A857C]" : "text-[#A39E94]"
          )}
          strokeWidth={1.75}
        />
        <ShimmerText active={thinking} className="text-[13px] tracking-[-0.01em]">
          {label}
        </ShimmerText>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-[#8A857C] transition-transform duration-300",
            open && "rotate-180"
          )}
          strokeWidth={1.75}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="thinking-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="relative mt-2 border-l border-[#E6E2D8] pl-3">
              {thinking ? (
                <div
                  className="pointer-events-none absolute inset-0 chatgpt-thinking-sheen"
                  aria-hidden
                />
              ) : null}

              {(searchActive || searchedCount > 0) && (
                <div className="mb-2.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#6F6C66]">
                    <Globe className="h-3 w-3" strokeWidth={1.75} />
                    <ShimmerText active={searchActive} className="text-[12px]">
                      {searchActive
                        ? searchLabel
                        : searchedLabel.replace("{n}", String(searchedCount))}
                    </ShimmerText>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {searchQueries
                      .slice(0, searchActive ? searchQueries.length : searchedCount)
                      .map((q) => (
                        <motion.span
                          key={q}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35 }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F7F7F5] px-2 py-0.5 text-[11px] text-[#3F3C38] ring-1 ring-[#E6E2D8]"
                        >
                          <Search className="h-2.5 w-2.5 opacity-60" strokeWidth={2} />
                          {q}
                        </motion.span>
                      ))}
                  </div>
                </div>
              )}

              <ul className="space-y-1.5">
                {steps.slice(0, visibleSteps).map((step, i) => (
                  <motion.li
                    key={`${step}-${i}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[12.5px] leading-5 text-[#6F6C66]"
                  >
                    {step}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function renderInlineMarkdown(
  text: string,
  keyPrefix: string,
  citations: number[]
): ReactNode[] {
  // Split bold (**...**) and citation markers ([1])
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      return (
        <strong key={key} className="font-semibold text-[#141414]">
          {bold[1]}
        </strong>
      );
    }
    const cite = part.match(/^\[(\d+)\]$/);
    if (cite) {
      const n = Number(cite[1]);
      if (!citations.includes(n)) return <span key={key}>{part}</span>;
      return (
        <span
          key={key}
          className="mx-0.5 inline-flex h-[18px] min-w-[18px] translate-y-[-1px] items-center justify-center rounded-full bg-[#EFEDE6] px-1 align-middle text-[10px] font-medium text-[#3F3C38] ring-1 ring-[#E6E2D8]"
          aria-hidden
        >
          {n}
        </span>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** Hide an unfinished **bold** marker while the answer is still streaming. */
function sanitizePartialMarkdown(text: string) {
  const markers = text.match(/\*\*/g)?.length ?? 0;
  if (markers % 2 === 0) return text;
  const last = text.lastIndexOf("**");
  return `${text.slice(0, last)}${text.slice(last + 2)}`;
}

function AnswerWithCitations({
  text,
  citations,
}: {
  text: string;
  citations: number[];
}) {
  const safe = sanitizePartialMarkdown(text);
  return (
    <div className="space-y-3 text-[15px] leading-7 text-[#141414]">
      {safe.split("\n").map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={`br-${lineIdx}`} className="h-2" />;
        }
        return (
          <p key={`line-${lineIdx}`} className="whitespace-pre-wrap">
            {renderInlineMarkdown(line, `l${lineIdx}`, citations)}
          </p>
        );
      })}
    </div>
  );
}

type SidebarGroup = {
  label: string;
  icon: "folder" | "recent";
  items: { id: string; label: string; selectable?: boolean }[];
};

export function ChatGPTCloneDemo({
  cases,
  activeId,
  onActiveChange,
  labels,
  sidebarGroups,
}: {
  cases: DemoCase[];
  activeId: string;
  onActiveChange: (id: string) => void;
  labels: {
    newChat: string;
    placeholder: string;
    sources: string;
    searching: string;
    searched: string;
    sourcePanel: string;
    model: string;
  };
  sidebarGroups: SidebarGroup[];
}) {
  const reduced = usePrefersReducedMotion();
  const demo = cases.find((c) => c.id === activeId) ?? cases[0];
  const [phase, setPhase] = useState<Phase>("typing");
  const [typed, setTyped] = useState("");
  const [thinkingOpen, setThinkingOpen] = useState(true);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [searchActive, setSearchActive] = useState(false);
  const [searchedCount, setSearchedCount] = useState(0);
  const [answerTyped, setAnswerTyped] = useState("");
  const [thoughtSeconds, setThoughtSeconds] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const thinkStart = useRef(0);
  const userOpenedThinking = useRef(false);
  const timers = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const schedule = useCallback(
    (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, reduced ? Math.min(ms, 40) : ms);
      timers.current.push(id);
    },
    [reduced]
  );

  const resetForCase = useCallback(() => {
    clearTimers();
    setPhase("typing");
    setTyped("");
    setThinkingOpen(true);
    userOpenedThinking.current = false;
    setVisibleSteps(0);
    setSearchActive(false);
    setSearchedCount(0);
    setAnswerTyped("");
    setThoughtSeconds(0);
    setRunKey((k) => k + 1);
  }, [clearTimers]);

  useEffect(() => {
    clearTimers();
    setPhase("typing");
    setTyped("");
    setThinkingOpen(true);
    userOpenedThinking.current = false;
    setVisibleSteps(0);
    setSearchActive(false);
    setSearchedCount(0);
    setAnswerTyped("");
    setThoughtSeconds(0);

    const prompt = demo.userPrompt;

    if (reduced) {
      setPhase("sent");
      setVisibleSteps(demo.reasoningSteps.length);
      setSearchedCount(demo.searchQueries.length);
      setAnswerTyped(demo.answer);
      setThoughtSeconds(4);
      setThinkingOpen(false);
      setPhase("done");
      return () => clearTimers();
    }

    let i = 0;
    const typeNext = () => {
      i += 1;
      setTyped(prompt.slice(0, i));
      if (i < prompt.length) {
        const ch = prompt[i - 1];
        schedule(
          typeNext,
          ch === " "
            ? TIMING.typeSpace
            : TIMING.typeBase + Math.random() * TIMING.typeJitter
        );
      } else {
        schedule(() => {
          setPhase("sent");
          setTyped("");
          schedule(() => {
            setPhase("thinking");
            thinkStart.current = performance.now();
            setThinkingOpen(true);
            setSearchActive(true);

            schedule(() => {
              setPhase("searching");
              let q = 0;
              const revealQuery = () => {
                q += 1;
                setSearchedCount(q);
                if (q < demo.searchQueries.length) {
                  schedule(revealQuery, TIMING.perQuery);
                } else {
                  setSearchActive(false);
                  setPhase("reasoning");
                  let s = 0;
                  const revealStep = () => {
                    s += 1;
                    setVisibleSteps(s);
                    if (s < demo.reasoningSteps.length) {
                      schedule(revealStep, TIMING.perStep);
                    } else {
                      const secs = Math.max(
                        3,
                        Math.round((performance.now() - thinkStart.current) / 1000)
                      );
                      setThoughtSeconds(secs);
                      if (!userOpenedThinking.current) setThinkingOpen(false);
                      setPhase("answering");

                      let a = 0;
                      const streamAnswer = () => {
                        const chunk =
                          TIMING.streamCharsMin +
                          Math.floor(
                            Math.random() *
                              (TIMING.streamCharsMax - TIMING.streamCharsMin + 1)
                          );
                        a = Math.min(demo.answer.length, a + chunk);
                        setAnswerTyped(demo.answer.slice(0, a));
                        if (a < demo.answer.length) {
                          schedule(streamAnswer, TIMING.streamGap);
                        } else {
                          setPhase("done");
                          schedule(() => {
                            const idx = cases.findIndex((c) => c.id === demo.id);
                            const next = cases[(idx + 1) % cases.length];
                            onActiveChange(next.id);
                          }, TIMING.holdDone);
                        }
                      };
                      schedule(streamAnswer, TIMING.beforeAnswer);
                    }
                  };
                  schedule(revealStep, TIMING.beforeSteps);
                }
              };
              schedule(revealQuery, TIMING.perQuery);
            }, TIMING.beforeSearch);
          }, TIMING.beforeThink);
        }, TIMING.afterType);
      }
    };
    schedule(typeNext, 700);

    return () => clearTimers();
  }, [
    clearTimers,
    cases,
    demo.answer,
    demo.id,
    demo.reasoningSteps.length,
    demo.searchQueries.length,
    demo.userPrompt,
    onActiveChange,
    reduced,
    runKey,
    schedule,
  ]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [typed, answerTyped, visibleSteps, searchedCount, phase, reduced]);

  const thinking =
    phase === "thinking" || phase === "searching" || phase === "reasoning";
  const thinkingLabel = thinking
    ? demo.thinkingLabel
    : demo.thoughtForLabel(thoughtSeconds || 1);

  const showUser = phase !== "typing";
  const showAssistant =
    phase === "thinking" ||
    phase === "searching" ||
    phase === "reasoning" ||
    phase === "answering" ||
    phase === "done";

  return (
    <div className="relative flex h-full min-h-0 w-full overflow-hidden rounded-[14px] bg-white shadow-[0_18px_50px_rgba(20,20,20,0.08)] ring-1 ring-[#E6E2D8]">
      <style>{`
        .ai-ink-shimmer{
          background-image:linear-gradient(90deg,rgba(20,20,20,.35) 0%,rgba(20,20,20,.92) 45%,rgba(20,20,20,.35) 90%);
          background-size:220% 100%;
          animation:chatgptShimmer 2.1s linear infinite;
        }
      `}</style>
      <aside className="hidden w-[220px] shrink-0 flex-col border-r border-[#E6E2D8] bg-[#F7F7F5] md:flex">
        <div className="flex h-12 items-center gap-1 px-3">
            <button
              type="button"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6F6C66] hover:bg-[#F1EFEB] hover:text-[#141414]"
              aria-label="Sidebar"
            >
              <PanelLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => resetForCase()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6F6C66] hover:bg-[#F1EFEB] hover:text-[#141414]"
              aria-label={labels.newChat}
            >
              <SquarePen className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4 pt-1">
          {sidebarGroups.map((group) => (
            <div key={group.label} className="mb-4">
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[10px] font-kraftig tracking-[0.08em] text-[#8A857C] uppercase">
                {group.icon === "recent" ? (
                  <MessageSquare className="h-3 w-3" strokeWidth={1.75} />
                ) : (
                  <Folder className="h-3 w-3" strokeWidth={1.75} />
                )}
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.selectable !== false && item.id === activeId;
                  const selectable = item.selectable !== false && cases.some((c) => c.id === item.id);
                  return (
                    <li key={`${group.label}-${item.id}`}>
                      <button
                        type="button"
                        disabled={!selectable}
                        onClick={() => {
                          if (selectable) onActiveChange(item.id);
                        }}
                        className={cn(
                          "w-full truncate rounded-[10px] px-2.5 py-1.5 text-left text-[12.5px] tracking-[-0.01em] transition-colors",
                          active
                            ? "bg-white text-[#141414]"
                            : selectable
                              ? "text-[#3F3C38] hover:bg-[#F1EFEB] hover:text-[#141414]"
                              : "cursor-default text-[#8A857C]"
                        )}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Main chat */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-white">
        <div className="flex h-12 items-center justify-between border-b border-[#E6E2D8] px-3.5 md:px-5">
          <div className="flex items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={() => resetForCase()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6F6C66] hover:bg-[#F1EFEB]"
              aria-label={labels.newChat}
            >
              <SquarePen className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
          <div className="min-w-0 flex-1 md:pt-1">
            <p className="truncate font-kraftig text-[15px] tracking-[-0.02em] text-[#141414] md:text-[17px]">
              {demo.keyword}
            </p>
            <p className="truncate text-[11px] text-[#8A857C] md:text-[12px]">
              {labels.model}
            </p>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A857C] hover:bg-[#F1EFEB] hover:text-[#141414]"
              aria-hidden
            >
              <Command className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A857C] hover:bg-[#F1EFEB] hover:text-[#141414]"
              aria-hidden
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            ref={scrollRef}
            className="absolute inset-0 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
          >
            <div className="mx-auto flex max-w-[560px] flex-col gap-5">
              {showUser ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex justify-end"
                >
                  <div className="max-w-[88%] rounded-[14px] bg-[#F7F7F5] px-4 py-2.5 text-[14.5px] leading-6 text-[#141414]">
                    {demo.userPrompt}
                  </div>
                </motion.div>
              ) : null}

              {showAssistant ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <ThinkingBlock
                    open={thinkingOpen}
                    onToggle={() => {
                      userOpenedThinking.current = true;
                      setThinkingOpen((v) => !v);
                    }}
                    thinking={thinking}
                    label={thinkingLabel}
                    steps={demo.reasoningSteps}
                    visibleSteps={visibleSteps}
                    searchActive={searchActive}
                    searchQueries={demo.searchQueries}
                    searchedCount={searchedCount}
                    searchLabel={labels.searching}
                    searchedLabel={labels.searched}
                  />

                  {answerTyped ? (
                    <AnswerWithCitations
                      text={answerTyped}
                      citations={demo.citations}
                    />
                  ) : null}

                  {(phase === "answering" || phase === "done") && demo.board ? (
                    <div className="mt-4 overflow-hidden rounded-[14px] bg-[#F7F7F5]">
                      <p className="px-3.5 pt-3 text-[10px] font-kraftig tracking-[0.08em] text-[#8A857C] uppercase">
                        {demo.board.label}
                      </p>
                      <ul>
                        {demo.board.rows.map((row) => (
                          <li
                            key={row.title}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-kraftig text-[#141414]">
                                {row.title}
                              </p>
                              <p className="truncate text-[12px] text-[#6F6C66]">
                                {row.detail}
                              </p>
                            </div>
                            <p
                              className={cn(
                                "shrink-0 text-[13px] font-kraftig",
                                row.tone === "due"
                                  ? "text-[#C1443A]"
                                  : row.tone === "ok"
                                    ? "text-[#1C8A5C]"
                                    : "text-[#141414]"
                              )}
                            >
                              {row.value}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {(phase === "answering" || phase === "done") && answerTyped ? (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F7F5] px-2.5 py-1 text-[12px] text-[#3F3C38] ring-1 ring-[#E6E2D8]">
                        <Globe className="h-3 w-3" strokeWidth={1.75} />
                        {labels.sources}
                        <span className="inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#EFEDE6] px-1 text-[10px] text-[#3F3C38]">
                          {demo.sources.length}
                        </span>
                      </span>
                    </div>
                  ) : null}
                </motion.div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Composer — pill like screenshot */}
        <div className="shrink-0 px-3 pb-3 pt-1 sm:px-6 sm:pb-5">
          <div className="mx-auto flex max-w-[560px] items-center gap-2 rounded-[14px] bg-white px-2.5 py-2 ring-1 ring-[#E6E2D8]">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8A857C]">
              <Plus className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <p
              className={cn(
                "min-w-0 flex-1 truncate text-[14px] leading-6",
                phase === "typing" && typed ? "text-[#141414]" : "text-[#8A857C]"
              )}
            >
              {phase === "typing" ? (
                <>
                  {typed || labels.placeholder}
                  <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-[2px] bg-[#141414] chatgpt-caret" />
                </>
              ) : (
                labels.placeholder
              )}
            </p>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8A857C]">
              <Mic className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
