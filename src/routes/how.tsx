import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/how")({
  head: () => ({
    meta: [
      { title: "How OptiMode works — concept" },
      { name: "description", content: "OptiMode is a concept for a user-controlled policy layer across apps." },
      { property: "og:title", content: "How OptiMode works — concept" },
      { property: "og:description", content: "A user-controlled policy layer for attention, explained." },
    ],
  }),
  component: How,
});

const STEPS = [
  { t: "You set the policy", d: "Pick a mode, decide per category whether things arrive now, at check-ins, or not at all, and name the people who always get through." },
  { t: "Services ask, not push", d: "Conceptually, apps would hand notifications to OptiMode instead of interrupting you directly." },
  { t: "One calm digest", d: "OptiMode applies your rules and delivers a single grouped inbox on your schedule." },
];

function How() {
  return (
    <AppShell>
      <p className="eyebrow">Concept</p>
      <h1 className="font-display mt-2 max-w-2xl text-5xl leading-none sm:text-6xl">How OptiMode works</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">People should decide when and how digital services can reach them. OptiMode imagines a user-controlled policy layer that sits between you and the apps competing for your attention.</p>
      <ol className="mt-10 grid gap-3 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className="surface p-6">
            <span className="font-display text-5xl text-muted-foreground">0{i + 1}</span>
            <h2 className="mt-4 font-medium">{s.t}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
          </li>
        ))}
      </ol>
      <aside className="mt-6 rounded-2xl border border-foreground bg-accent p-6">
        <h2 className="font-medium">What this prototype is — and isn't</h2>
        <p className="mt-2 text-sm">This is a front-end demo with synthetic data stored only in your browser. It does not read, block, or control your device's notifications or any third-party app. Statistics are illustrative.</p>
      </aside>
    </AppShell>
  );
}
