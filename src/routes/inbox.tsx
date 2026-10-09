import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, BellOff, Undo2 } from "lucide-react";
import { AppShell, ModeSwitcher } from "@/components/AppShell";
import type { ReactNode } from "react";
import { useOpti, pendingByDelivery, CHECK_INS, MODES, type Notice, type Delivery } from "@/lib/optimode";

export const Route = createFileRoute("/inbox")({
  head: () => ({
    meta: [
      { title: "Attention inbox — OptiMode" },
      { name: "description", content: "One calm digest of demo notifications, grouped by how they reach you." },
      { property: "og:title", content: "Attention inbox — OptiMode" },
      { property: "og:description", content: "One calm digest instead of constant pings." },
    ],
  }),
  component: InboxPage,
});

const GROUPS: { key: Delivery; title: string; note: string }[] = [
  { key: "now", title: "Now", note: "Allowed through immediately" },
  { key: "scheduled", title: `Scheduled · check-ins at ${CHECK_INS.join(" & ")}`, note: "Batched for planned check-ins" },
  { key: "muted", title: "Muted", note: "Held silently by your category rule" },
];

function InboxPage() {
  const { state, setStatus, setRule } = useOpti();
  const pending = state.notices.filter((n) => n.status === "pending");
  const groups = pendingByDelivery(state);
  const snoozed = state.notices.filter((n) => n.status === "snoozed");
  const handled = state.notices.filter((n) => n.status === "handled");

  return (
    <AppShell>
      <div className="grid gap-6 md:grid-cols-[1fr_20rem] md:items-end">
        <div>
          <p className="eyebrow">Digest</p>
          <h1 className="font-display mt-2 text-5xl sm:text-6xl">Attention inbox</h1>
        </div>
        <ModeSwitcher />
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Synthetic demo notifications only — OptiMode does not read or intercept notifications from your device or other apps.
        {state.mode !== "balanced" && ` Muting a category is available in Balanced mode; ${MODES[state.mode].label} mode pauses category rules.`}
      </p>

      {pending.length === 0 && (
        <div className="surface mt-10 p-10 text-center">
          <p className="font-display text-3xl">All clear.</p>
          <p className="mt-2 text-sm text-muted-foreground">Nothing is waiting for your attention. Use Reset to reload demo items.</p>
        </div>
      )}

      {GROUPS.map((g) => {
        const items = groups[g.key];
        if (!items.length) return null;
        return (
          <section key={g.key} className="mt-10" aria-label={g.title}>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <h2 className="text-sm font-medium">{g.title} <span className="text-muted-foreground">· {items.length}</span></h2>
              <p className="hidden text-xs text-muted-foreground sm:block">{g.note}</p>
            </div>
            <ul className="divide-y divide-border">
              {items.map((n) => (
                <Item key={n.id} n={n}>
                  <Action label="Handled" icon={Check} onClick={() => setStatus(n.id, "handled")} />
                  <Action label="Snooze" icon={Clock} onClick={() => setStatus(n.id, "snoozed")} />
                  {state.mode === "balanced" && !state.priority.includes(n.sender) && state.rules[n.category] !== "muted" && (
                    <Action label={`Mute ${n.category}`} icon={BellOff} onClick={() => setRule(n.category, "muted")} />
                  )}
                </Item>
              ))}
            </ul>
          </section>
        );
      })}

      {[{ t: "Snoozed", list: snoozed }, { t: "Handled", list: handled }].map(({ t, list }) =>
        list.length ? (
          <section key={t} className="mt-10 opacity-70" aria-label={t}>
            <h2 className="border-b border-border pb-2 text-sm font-medium">{t} <span className="text-muted-foreground">· {list.length}</span></h2>
            <ul className="divide-y divide-border">
              {list.map((n) => (
                <Item key={n.id} n={n}>
                  <Action label="Restore" icon={Undo2} onClick={() => setStatus(n.id, "pending")} />
                </Item>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </AppShell>
  );
}

function Item({ n, children }: { n: Notice; children: ReactNode }) {
  return (
    <li className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-border px-2 py-0.5">{n.category}</span>
          <time>{n.time}</time>
          <span className="sr-only">from</span>
        </div>
        <p className="mt-1 font-medium">{n.sender}</p>
        <p className="text-sm text-muted-foreground">{n.message}</p>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

function Action({ label, icon: Icon, onClick }: { label: string; icon: typeof Check; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:border-foreground hover:bg-accent">
      <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
    </button>
  );
}
