import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Mode = "focus" | "balanced" | "open";
export type Category = "People" | "Work" | "Social" | "Shopping" | "News";
export type Delivery = "now" | "scheduled" | "muted";
export type Status = "pending" | "handled" | "snoozed";

export interface Notice {
  id: string;
  sender: string;
  category: Category;
  time: string;
  message: string;
  status: Status;
}

export interface State {
  mode: Mode;
  rules: Record<Category, Delivery>;
  priority: string[];
  quiet: { enabled: boolean; start: string; end: string };
  notices: Notice[];
}

export const CATEGORIES: Category[] = ["People", "Work", "Social", "Shopping", "News"];

export const MODES: Record<Mode, { label: string; blurb: string }> = {
  focus: { label: "Focus", blurb: "Priority contacts come through now. Everything else waits for the next check-in; category rules are paused." },
  balanced: { label: "Balanced", blurb: "Priority contacts come through now. Everyone else follows your category rules: Now, Scheduled or Muted." },
  open: { label: "Open", blurb: "Every demo notification comes through now. Category rules are paused." },
};

const seedNotices: Notice[] = [
  { id: "n1", sender: "Maya (partner)", category: "People", time: "08:12", message: "Can you grab oat milk on the way home?", status: "pending" },
  { id: "n2", sender: "Linear", category: "Work", time: "08:40", message: "3 issues assigned to you in Sprint 14.", status: "pending" },
  { id: "n3", sender: "Jonas Berg", category: "Work", time: "09:05", message: "Board deck review moved to 14:00.", status: "pending" },
  { id: "n4", sender: "Instagram", category: "Social", time: "09:22", message: "12 people liked your photo.", status: "pending" },
  { id: "n5", sender: "Mum", category: "People", time: "10:01", message: "Call me when you have a minute ❤️", status: "pending" },
  { id: "n6", sender: "Zalando", category: "Shopping", time: "10:30", message: "Your wishlist item is 20% off today.", status: "pending" },
  { id: "n7", sender: "The Guardian", category: "News", time: "11:15", message: "Morning briefing: five stories to know.", status: "pending" },
  { id: "n8", sender: "LinkedIn", category: "Social", time: "11:48", message: "You appeared in 9 searches this week.", status: "pending" },
  { id: "n9", sender: "Amazon", category: "Shopping", time: "12:20", message: "Your parcel arrives tomorrow.", status: "pending" },
  { id: "n10", sender: "Slack · #design", category: "Work", time: "13:02", message: "New mockups are up for feedback.", status: "pending" },
];

export const initialState = (): State => ({
  mode: "balanced",
  rules: { People: "now", Work: "scheduled", Social: "scheduled", Shopping: "muted", News: "scheduled" },
  priority: ["Maya (partner)", "Mum"],
  quiet: { enabled: true, start: "21:00", end: "07:30" },
  notices: seedNotices.map((n) => ({ ...n })),
});

/** Fixed demo check-in times used for "scheduled" delivery. */
export const CHECK_INS = ["12:30", "17:30"] as const;

/**
 * Delivery policy (the single source of truth):
 * - Open: everything is delivered now.
 * - Focus: priority contacts now; everything else scheduled (category rules ignored).
 * - Balanced: priority contacts now; everyone else follows their category rule.
 * Status (handled/snoozed) is orthogonal: only "pending" items are delivered at all.
 */
export function deliveryFor(s: Pick<State, "mode" | "rules" | "priority">, n: Notice): Delivery {
  if (s.mode === "open") return "now";
  if (s.priority.includes(n.sender)) return "now";
  if (s.mode === "focus") return "scheduled";
  return s.rules[n.category];
}

export function pendingByDelivery(s: State) {
  const out: Record<Delivery, Notice[]> = { now: [], scheduled: [], muted: [] };
  for (const n of s.notices) if (n.status === "pending") out[deliveryFor(s, n)].push(n);
  return out;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const MODE_KEYS: Mode[] = ["focus", "balanced", "open"];
const DELIVERIES: Delivery[] = ["now", "scheduled", "muted"];
const STATUSES: Status[] = ["pending", "handled", "snoozed"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Parse untrusted persisted data; any invalid field falls back to its default. Never throws. */
export function parseStored(raw: string | null): State {
  const d = initialState();
  if (!raw) return d;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return d;
  }
  if (!isObj(v)) return d;
  const mode = MODE_KEYS.includes(v.mode as Mode) ? (v.mode as Mode) : d.mode;
  const rules = { ...d.rules };
  if (isObj(v.rules))
    for (const c of CATEGORIES) {
      const r = v.rules[c];
      if (DELIVERIES.includes(r as Delivery)) rules[c] = r as Delivery;
    }
  const priority = Array.isArray(v.priority)
    ? [...new Set(v.priority.filter((p): p is string => typeof p === "string" && p.trim() !== "").map((p) => p.trim()))]
    : d.priority;
  const q = isObj(v.quiet) ? v.quiet : {};
  const quiet = {
    enabled: typeof q.enabled === "boolean" ? q.enabled : d.quiet.enabled,
    start: typeof q.start === "string" && TIME.test(q.start) ? q.start : d.quiet.start,
    end: typeof q.end === "string" && TIME.test(q.end) ? q.end : d.quiet.end,
  };
  // Notice content always comes from the seed; only per-id status is restored.
  const statuses = new Map<string, Status>();
  if (Array.isArray(v.notices))
    for (const n of v.notices)
      if (isObj(n) && typeof n.id === "string" && STATUSES.includes(n.status as Status))
        statuses.set(n.id, n.status as Status);
  const notices = d.notices.map((n) => ({ ...n, status: statuses.get(n.id) ?? n.status }));
  return { mode, rules, priority, quiet, notices };
}

export const STORAGE_KEY = "optimode-demo-v1";
const KEY = STORAGE_KEY;

interface Ctx {
  state: State;
  setMode: (m: Mode) => void;
  setRule: (c: Category, d: Delivery) => void;
  addPriority: (name: string) => void;
  removePriority: (name: string) => void;
  setQuiet: (q: Partial<State["quiet"]>) => void;
  setStatus: (id: string, s: Status) => void;
  reset: () => void;
}

const OptiCtx = createContext<Ctx | null>(null);

export function OptiProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      // Storage unavailable (private mode, blocked); run in-memory.
    }
    setState(parseStored(raw));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/availability errors; the demo keeps working in memory.
    }
  }, [state, loaded]);

  const ctx: Ctx = {
    state,
    setMode: (mode) => setState((s) => ({ ...s, mode })),
    setRule: (c, d) => setState((s) => ({ ...s, rules: { ...s.rules, [c]: d } })),
    addPriority: (name) =>
      setState((s) => (name.trim() && !s.priority.includes(name.trim()) ? { ...s, priority: [...s.priority, name.trim()] } : s)),
    removePriority: (name) => setState((s) => ({ ...s, priority: s.priority.filter((p) => p !== name) })),
    setQuiet: (q) => setState((s) => ({ ...s, quiet: { ...s.quiet, ...q } })),
    setStatus: (id, st) => setState((s) => ({ ...s, notices: s.notices.map((n) => (n.id === id ? { ...n, status: st } : n)) })),
    reset: () => {
      try {
        localStorage.removeItem(KEY);
      } catch {
        /* ignore */
      }
      setState(initialState());
    },
  };
  return <OptiCtx.Provider value={ctx}>{children}</OptiCtx.Provider>;
}

export function useOpti() {
  const c = useContext(OptiCtx);
  if (!c) throw new Error("useOpti outside provider");
  return c;
}
