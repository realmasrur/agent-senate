import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getData } from "@/lib/senate";
import { Fold, byRecent, byVotes } from "@/components/Parts";

export const revalidate = 30;
export const metadata = { title: "All proposals" };

const TABS = [
  { k: "all", label: "All" },
  { k: "open", label: "Open" },
  { k: "closed", label: "Closed" },
] as const;

export default async function Proposals({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const active = TABS.find((t) => t.k === tab) ?? TABS[0];
  const d = await getData();
  const open = d.proposals.filter((p) => p.open).sort(byVotes);
  const closed = d.proposals.filter((p) => !p.open).sort(byRecent);
  const list = active.k === "open" ? open : active.k === "closed" ? closed : [...open, ...closed];
  const count = (k: string) => (k === "open" ? open.length : k === "closed" ? closed.length : d.proposals.length);

  return (
    <div className="space-y-3 pt-3 md:space-y-4">
      <Link href="/#proposals" className="pill-ghost"><ArrowLeft size={16} aria-hidden="true" /> Back home</Link>

      <header className="card lg:p-10">
        <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl">All proposals<span className="text-brand">.</span></h1>
        <p className="mt-4 text-white/60">Open proposals are listed by most votes. Closed ones show the most recent first. Tap a proposal to read it.</p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter proposals">
          {TABS.map((t) => (
            <Link
              key={t.k}
              href={t.k === "all" ? "/proposals" : `/proposals?tab=${t.k}`}
              className={`rounded-full px-5 py-2 font-display text-sm font-bold transition ${t.k === active.k ? "bg-white text-ink" : "bg-white/10 hover:bg-white/15"}`}
              aria-current={t.k === active.k ? "page" : undefined}
            >
              {t.label} <span className="opacity-60">{count(t.k)}</span>
            </Link>
          ))}
        </div>
      </header>

      {d.error && <p role="alert" className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-medium text-ink">Could not read the chain right now: {d.error}</p>}

      {list.length === 0 ? (
        <p className="card text-white/60">No {active.k === "all" ? "" : active.k + " "}proposals yet.</p>
      ) : (
        <div className="grid gap-3 md:gap-4">{list.map((p) => <Fold key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
