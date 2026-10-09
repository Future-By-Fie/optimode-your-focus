import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AppShell, ModeSwitcher } from "@/components/AppShell";
import { useOpti, pendingByDelivery, CHECK_INS, MODES } from "@/lib/optimode";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OptiMode — Your attention. Your rules." },
      { name: "description", content: "A prototype of a user-controlled attention and notification layer." },
      { property: "og:title", content: "OptiMode — Your attention. Your rules." },
      { property: "og:description", content: "Decide when and how digital services can reach you." },
    ],
  }),
  component: Home,
});

function Home() {
  const { state } = useOpti();
  const pending = state.notices.filter((n) => n.status === "pending");
  const g = pendingByDelivery(state);
  const now = g.now.length;
  const scheduled = g.scheduled.length;
  const muted = g.muted.length;
  const handled = state.notices.filter((n) => n.status === "handled").length;
  // Synthetic: pending demo items that would not interrupt immediately under current rules.
  const avoided = scheduled + muted;

  return (
    <AppShell>
      <section className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="eyebrow">Currently in {MODES[state.mode].label} mode</p>
          <h1 className="font-display mt-3 text-5xl leading-[0.95] sm:text-7xl">
            Your attention.<br /><em className="relative">Your rules.<span className="absolute -bottom-1 left-0 -z-10 h-4 w-full bg-accent" aria-hidden="true" /></em>
          </h1>
        </div>
        <ModeSwitcher />
      </section>

      <p className="mt-12 text-xs text-muted-foreground">Today, from synthetic demo notifications</p>
      <section aria-label="Today's summary from demo data" className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Reaching you now" value={now} highlight />
        <Stat label="Waiting for check-in" value={scheduled} />
        <Stat label="Muted" value={muted} />
        <Stat label="Handled today" value={handled} />
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-2">
        <Link to="/inbox" className="surface group flex items-center justify-between p-6 hover:border-foreground">
          <div>
            <p className="eyebrow">Attention inbox</p>
            <p className="font-display mt-1 text-3xl">{pending.length} in your digest</p>
          </div>
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link to="/rules" className="surface group flex items-center justify-between p-6 hover:border-foreground">
          <div>
            <p className="eyebrow">Delivery rules</p>
            <p className="font-display mt-1 text-3xl">{state.priority.length} priority contacts</p>
          </div>
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <section className="surface mt-6 p-6 md:p-8" aria-labelledby="reflect">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="reflect" className="font-display text-3xl">Daily reflection</h2>
          <span className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted-foreground">Illustrative synthetic demo data — no real tracking</span>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
          <Reflect k="Interruptions deferred (demo)" v={avoided} />
          <Reflect k="Planned check-ins (demo)" v={state.mode === "open" ? 0 : CHECK_INS.length} />
          <Reflect k="Longest focus block (sample)" v="1h 48m" />
          <Reflect k="Quiet hours (preference)" v={state.quiet.enabled ? `${state.quiet.start}–${state.quiet.end}` : "Off"} />
        </dl>
      </section>
    </AppShell>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? "border-foreground bg-accent" : "surface"}`}>
      <p className="font-display text-5xl">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
function Reflect({ k, v }: { k: string; v: string | number }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{k}</dt>
      <dd className="font-display mt-1 text-3xl">{v}</dd>
    </div>
  );
}
