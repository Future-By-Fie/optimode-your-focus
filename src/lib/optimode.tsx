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
  focus: { label: "Focus", blurb: "Only priority contacts reach you. Everything else waits quietly." },
  balanced: { label: "Balanced", blurb: "Important items follow your rules; the rest arrive in planned check-ins." },
  open: { label: "Open", blurb: "Every demo notification is allowed through as it arrives." },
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

/** How a notice is delivered under the current mode and rules. */
export function deliveryFor(s: State, n: Notice): Delivery {
  const isPriority = s.priority.includes(n.sender);
  if (s.mode === "open") return "now";
  if (s.mode === "focus") return isPriority ? "now" : "scheduled";
  if (isPriority) return "now";
  return s.rules[n.category];
}

const KEY = "optimode-demo-v1";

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
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initialState(), ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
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
    reset: () => setState(initialState()),
  };
  return <OptiCtx.Provider value={ctx}>{children}</OptiCtx.Provider>;
}

export function useOpti() {
  const c = useContext(OptiCtx);
  if (!c) throw new Error("useOpti outside provider");
  return c;
}
