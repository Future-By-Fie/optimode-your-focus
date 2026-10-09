import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useOpti, CATEGORIES, MODES, type Delivery } from "@/lib/optimode";

export const Route = createFileRoute("/rules")({
  head: () => ({
    meta: [
      { title: "Delivery rules — OptiMode" },
      { name: "description", content: "Choose how each category may reach you: now, scheduled, or muted." },
      { property: "og:title", content: "Delivery rules — OptiMode" },
      { property: "og:description", content: "Set categories, priority contacts and quiet hours." },
    ],
  }),
  component: RulesPage,
});

const OPTS: { v: Delivery; l: string }[] = [
  { v: "now", l: "Now" },
  { v: "scheduled", l: "Scheduled" },
  { v: "muted", l: "Muted" },
];

function RulesPage() {
  const { state, setRule, addPriority, removePriority, setQuiet } = useOpti();
  const [name, setName] = useState("");

  return (
    <AppShell>
      <p className="eyebrow">Policy</p>
      <h1 className="font-display mt-2 text-5xl sm:text-6xl">Delivery rules</h1>
      <p className="mt-3 max-w-lg text-sm text-muted-foreground">
        Category rules take effect in <strong>Balanced</strong> mode only. Priority contacts always come through now. Focus schedules everyone else; Open lets everything through.
        {state.mode !== "balanced" && <span className="mt-2 block text-foreground">You are in {MODES[state.mode].label} mode, so these category rules are currently paused.</span>}
      </p>

      <section className="surface mt-8 divide-y divide-border" aria-label="Categories">
        {CATEGORIES.map((c) => (
          <div key={c} className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <p className="font-medium" id={`cat-${c}`}>{c}</p>
            <div role="group" aria-labelledby={`cat-${c}`} className="grid grid-cols-3 gap-1 rounded-full border border-border p-1">
              {OPTS.map((o) => {
                const on = state.rules[c] === o.v;
                return (
                  <button key={o.v} type="button" aria-pressed={on} onClick={() => setRule(c, o.v)}
                    className={`rounded-full px-4 py-1.5 text-sm ${on ? (o.v === "now" ? "bg-accent text-accent-foreground ring-1 ring-foreground" : "bg-foreground text-background") : "text-muted-foreground hover:text-foreground"}`}>
                    {o.l}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="surface p-6" aria-labelledby="pc">
          <h2 id="pc" className="font-display text-3xl">Priority contacts</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {state.priority.length === 0 && <li className="text-sm text-muted-foreground">No priority contacts yet.</li>}
            {state.priority.map((p) => (
              <li key={p} className="inline-flex items-center gap-1 rounded-full bg-accent py-1 pl-3 pr-1 text-sm ring-1 ring-foreground">
                {p}
                <button type="button" onClick={() => removePriority(p)} aria-label={`Remove ${p}`} className="rounded-full p-1 hover:bg-foreground/10"><X className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addPriority(name); setName(""); }}>
            <label htmlFor="newp" className="sr-only">Contact name</label>
            <input id="newp" value={name} onChange={(e) => setName(e.target.value)} placeholder="Sender name, e.g. Jonas Berg"
              className="min-w-0 flex-1 rounded-full border border-input bg-background px-4 py-2 text-sm" />
            <button type="submit" disabled={!name.trim()} className="rounded-full bg-foreground px-4 py-2 text-sm text-background disabled:opacity-40">Add</button>
          </form>
        </section>

        <section className="surface p-6" aria-labelledby="qh">
          <div className="flex items-center justify-between">
            <h2 id="qh" className="font-display text-3xl">Quiet hours</h2>
            <button type="button" role="switch" aria-checked={state.quiet.enabled} aria-label="Quiet hours"
              onClick={() => setQuiet({ enabled: !state.quiet.enabled })}
              className={`relative h-7 w-12 rounded-full border border-foreground transition-colors ${state.quiet.enabled ? "bg-accent" : "bg-secondary"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-all ${state.quiet.enabled ? "left-6" : "left-0.5"}`} />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["start", "end"] as const).map((k) => (
              <label key={k} className="text-sm text-muted-foreground">
                {k === "start" ? "From" : "Until"}
                <input type="time" value={state.quiet[k]} disabled={!state.quiet.enabled}
                  onChange={(e) => setQuiet({ [k]: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-input bg-background px-3 py-2 text-foreground disabled:opacity-40" />
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Saved as a preference only. In this prototype, quiet hours do not change delivery and nothing on your device is silenced.</p>
        </section>
      </div>
    </AppShell>
  );
}
